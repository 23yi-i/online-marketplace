#!/usr/bin/env node
/**
 * 下单并发与库存一致性验证脚本
 *
 * 目的：为简历中「实测库存为 1 时两人并发下单恰好 1 单成功，失败方事务完整回滚」提供可复现证据。
 *
 * 做法：不手工改数据库，而是把商品当前库存 S 切成"两份各需 N = floor(S/2) + 1 件"的下单量，
 *       两个不同用户同时提交订单 —— 数学上最多只有一个能成功，另一个必然因库存不足失败。
 *       这等价于"库存仅够一人购买"的极端场景（S=1 时 N 恰好为 1）。
 *
 * 验证点：
 *   1. 恰好 1 单成功、1 单失败（失败原因：商品库存不足）
 *   2. 库存与销量只被扣减一次（没有双扣，即没有超卖）
 *   3. 失败方订单主表无记录（orders 的 insert 随事务回滚）
 *   4. 失败方购物车未被清空（说明整个事务完整回滚，而非只回滚了部分步骤）
 *   5. 清理阶段取消成功订单后库存精确还原
 *
 * 注意：两个用户持有各自的 Redisson 锁（mall:lock:order:{userId}），互不阻塞，
 *       所以本用例真正验证的是「条件 UPDATE + InnoDB 行锁」的原子性，
 *       分布式锁解决的是"同一用户重复提交"，两者职责不同，面试时不要混谈。
 *
 * 前置：后端已启动（默认 http://localhost:8081），数据库处于 init.sql 附近的状态。
 * 运行：node concurrency-test.mjs [productId]
 */

const BASE = process.env.BASE_URL || 'http://localhost:8081';
const PRODUCT_ID = Number(process.argv[2] || 1);

let pass = 0;
let fail = 0;
const failures = [];

function check(name, condition, detail) {
  if (condition) {
    pass += 1;
    console.log(`  \u2713 ${name}`);
  } else {
    fail += 1;
    failures.push(name);
    console.log(`  \u2717 ${name}${detail === undefined ? '' : `  ->  ${JSON.stringify(detail)}`}`);
  }
}

function section(title) {
  console.log(`\n${title}`);
}

async function api(method, path, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.authentication = token;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, body: json, text };
}

const ok = (r) => r.body && r.body.code === 1;
const num = (v) => Number(v);

async function registerAndLogin(tag) {
  const account = `cc${tag}${Date.now().toString().slice(-7)}`;
  await api('POST', '/user/user/register', { body: { account, password: '123456' } });
  const login = await api('POST', '/user/user/login', { body: { account, password: '123456' } });
  return { account, token: login.body?.data?.token };
}

const RECEIVER = {
  receiverName: '并发测试',
  receiverPhone: '13800000000',
  receiverAddress: '河北省保定市莲池区',
  remark: 'concurrency-test',
};

async function main() {
  console.log(`下单并发与库存一致性验证  ->  ${BASE}  (productId=${PRODUCT_ID})`);

  // ---------------------------------------------------------------
  section('0. 准备：计算下单量');

  const beforeRes = await api('GET', `/user/product/${PRODUCT_ID}`);
  if (!ok(beforeRes)) {
    console.error('商品查询失败，请确认后端已启动且商品存在：', beforeRes.status, beforeRes.text);
    process.exit(1);
  }
  const before = beforeRes.body.data;
  const stockBefore = num(before.stock);
  const salesBefore = num(before.sales);

  if (stockBefore < 1) {
    console.error(`商品 ${PRODUCT_ID} 当前库存为 ${stockBefore}，无法执行并发下单用例。`);
    console.error('提示：可换一个商品（node concurrency-test.mjs 2），或重新导入 init.sql。');
    process.exit(1);
  }

  // 每个用户都要求超过剩余库存的一半 -> 两人不可能同时成功
  const need = Math.floor(stockBefore / 2) + 1;
  console.log(`  库存 S = ${stockBefore}，销量 = ${salesBefore}`);
  console.log(`  每人下单量 N = floor(S/2) + 1 = ${need}  →  最多只有一人能买到`);

  const userA = await registerAndLogin('a');
  const userB = await registerAndLogin('b');
  check('两个测试账号注册并登录成功', !!userA.token && !!userB.token, { a: !!userA.token, b: !!userB.token });

  const addA = await api('POST', '/user/shoppingCart/add', { token: userA.token, body: { productId: PRODUCT_ID, number: need } });
  const addB = await api('POST', '/user/shoppingCart/add', { token: userB.token, body: { productId: PRODUCT_ID, number: need } });
  check(`用户 A 加购 ${need} 件成功`, ok(addA), addA.body);
  check(`用户 B 加购 ${need} 件成功`, ok(addB), addB.body);

  // ---------------------------------------------------------------
  section('1. 并发提交订单');

  const fire = async (user, label) => {
    const start = Date.now();
    const res = await api('POST', '/user/order/submit', { token: user.token, body: RECEIVER });
    return { label, user, res, ms: Date.now() - start };
  };

  const wallStart = Date.now();
  const [ra, rb] = await Promise.all([fire(userA, 'A'), fire(userB, 'B')]);
  const wallMs = Date.now() - wallStart;

  const results = [ra, rb];
  const winners = results.filter((r) => ok(r.res));
  const losers = results.filter((r) => !ok(r.res));

  console.log(`  请求耗时：A ${ra.ms}ms / B ${rb.ms}ms，总墙钟 ${wallMs}ms`);
  console.log(`  A 返回：${ra.res.body?.code === 1 ? '成功' : '失败'}  ${JSON.stringify(ra.res.body?.msg ?? ra.res.body?.data?.orderNo ?? '')}`);
  console.log(`  B 返回：${rb.res.body?.code === 1 ? '成功' : '失败'}  ${JSON.stringify(rb.res.body?.msg ?? rb.res.body?.data?.orderNo ?? '')}`);

  check('两个请求确实重叠执行（墙钟 < 两次耗时之和）', wallMs < ra.ms + rb.ms, { wallMs, a: ra.ms, b: rb.ms });
  check('恰好 1 单成功', winners.length === 1, results.map((r) => r.res.body?.code));
  check('恰好 1 单失败', losers.length === 1, results.map((r) => r.res.body?.code));
  check('失败方原因为「商品库存不足」', losers.length === 1 && losers[0].res.body?.msg === '商品库存不足', losers[0]?.res.body);

  const winner = winners[0];
  const loser = losers[0];
  const order = winner?.res.body?.data;

  // ---------------------------------------------------------------
  section('2. 库存与销量一致性（不超卖）');

  const afterRes = await api('GET', `/user/product/${PRODUCT_ID}`);
  const after = afterRes.body.data;
  const stockAfter = num(after.stock);
  const salesAfter = num(after.sales);

  console.log(`  库存 ${stockBefore} -> ${stockAfter}，销量 ${salesBefore} -> ${salesAfter}`);
  check(`库存只扣减一次（-${need}），未出现双扣`, stockAfter === stockBefore - need, { stockBefore, stockAfter, need });
  check(`销量只累加一次（+${need}）`, salesAfter === salesBefore + need, { salesBefore, salesAfter, need });
  check('库存未被扣成负数', stockAfter >= 0, stockAfter);

  // ---------------------------------------------------------------
  section('3. 失败方事务完整回滚');

  const winnerHistory = await api('GET', '/user/order/history?page=1&pageSize=10', { token: winner.user.token });
  const loserHistory = await api('GET', '/user/order/history?page=1&pageSize=10', { token: loser.user.token });

  check('成功方生成 1 笔订单', winnerHistory.body?.data?.total === 1, winnerHistory.body?.data?.total);
  check('失败方订单主表无残留记录（insert 已回滚）', loserHistory.body?.data?.total === 0, loserHistory.body?.data?.total);
  check('成功方订单明细完整（快照 1 条）', winnerHistory.body?.data?.records?.[0]?.items?.length === 1, winnerHistory.body?.data?.records?.[0]?.items);

  const loserCart = await api('GET', '/user/shoppingCart/list', { token: loser.user.token });
  check(
    '失败方购物车未被清空（证明清空购物车这一步也一起回滚了）',
    (loserCart.body?.data?.length ?? 0) >= 1,
    loserCart.body?.data,
  );

  // ---------------------------------------------------------------
  section('4. 清理与还原');

  const cancel = await api('PUT', `/user/order/cancel/${order?.id}`, { token: winner.user.token });
  check('取消成功方的订单成功', ok(cancel), cancel.body);

  const restoredRes = await api('GET', `/user/product/${PRODUCT_ID}`);
  const restored = num(restoredRes.body.data.stock);
  check(`取消订单后库存精确还原为 ${stockBefore}`, restored === stockBefore, { restored, stockBefore });

  await api('DELETE', '/user/shoppingCart/clean', { token: winner.user.token });
  await api('DELETE', '/user/shoppingCart/clean', { token: loser.user.token });

  // ---------------------------------------------------------------
  console.log(`\n${'='.repeat(58)}`);
  console.log(`通过 ${pass} 项，失败 ${fail} 项`);
  if (fail > 0) {
    console.log('失败用例：');
    failures.forEach((f) => console.log(`  - ${f}`));
  } else {
    console.log('结论：本次并发下单恰好 1 单成功，失败方事务完整回滚，库存与销量均无脏数据。');
  }
  console.log('='.repeat(58));
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('\n并发验证执行异常：', err);
  process.exit(1);
});
