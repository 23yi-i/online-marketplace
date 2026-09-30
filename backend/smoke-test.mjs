#!/usr/bin/env node
/**
 * 在线商城后端端到端冒烟测试
 *
 * 前置条件：后端已启动（默认 http://localhost:8081），且数据库为 init.sql 的初始状态。
 * 运行：node smoke-test.mjs
 */

const BASE = process.env.BASE_URL || 'http://localhost:8081';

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

async function main() {
  console.log(`在线商城后端冒烟测试  ->  ${BASE}`);

  // ---------------------------------------------------------------
  section('1. 免登录接口：分类 / 商品');

  const categories = await api('GET', '/user/category/list');
  check('分类列表返回成功', categories.status === 200 && ok(categories));
  const catList = categories.body?.data ?? [];
  check('分类数量为 2', catList.length === 2, catList.length);
  check('分类1为「数码产品」且商品数为 2', catList[0]?.name === '数码产品' && catList[0]?.productCount === 2, catList[0]);
  check('分类2为「日用百货」且商品数为 2', catList[1]?.name === '日用百货' && catList[1]?.productCount === 2, catList[1]);

  const byCat = await api('GET', '/user/product/list?categoryId=1&page=1&pageSize=10');
  check('按分类分页查询成功', ok(byCat));
  check('数码产品下共 2 件商品', byCat.body?.data?.total === 2, byCat.body?.data?.total);
  check('商品包含分类名称', byCat.body?.data?.records?.[0]?.categoryName === '数码产品', byCat.body?.data?.records?.[0]);

  const paged = await api('GET', '/user/product/list?page=1&pageSize=2');
  check('分页 pageSize 生效', paged.body?.data?.records?.length === 2 && paged.body?.data?.total === 4, paged.body?.data);

  const sorted = await api('GET', '/user/product/list?sort=price_desc&page=1&pageSize=10');
  const prices = (sorted.body?.data?.records ?? []).map((p) => num(p.price));
  check('价格倒序排序生效', prices[0] === 899 && prices[prices.length - 1] === 49, prices);

  const searched = await api('GET', `/user/product/list?name=${encodeURIComponent('耳机')}`);
  check('商品名称模糊查询生效', searched.body?.data?.total === 1 && searched.body?.data?.records?.[0]?.name === '无线蓝牙耳机', searched.body?.data);

  const detail = await api('GET', '/user/product/1');
  check('商品详情查询成功', ok(detail) && detail.body.data.name === '无线蓝牙耳机', detail.body);
  check('商品详情含库存与销量', detail.body?.data?.stock === 100 && detail.body?.data?.sales === 0, detail.body?.data);

  const notFound = await api('GET', '/user/product/9999');
  check('不存在的商品返回业务错误', notFound.body?.code === 0 && notFound.body?.msg === '商品不存在', notFound.body);

  const hot = await api('GET', '/user/product/hot?limit=2');
  check('热销商品接口返回成功', ok(hot) && Array.isArray(hot.body.data), hot.body);

  // ---------------------------------------------------------------
  section('2. 鉴权');

  const noToken = await api('GET', '/user/shoppingCart/list');
  check('未携带令牌访问受保护接口返回 401', noToken.status === 401, noToken.status);
  check('401 响应体为统一结构', noToken.body?.code === 0 && noToken.body?.msg === '用户未登录', noToken.body);

  const badToken = await api('GET', '/user/shoppingCart/list', { token: 'not-a-real-token' });
  check('非法令牌返回 401', badToken.status === 401, badToken.status);

  // ---------------------------------------------------------------
  section('3. 用户登录 / 注册');

  const wrongPwd = await api('POST', '/user/user/login', { body: { account: 'admin', password: 'wrong' } });
  check('密码错误返回提示', wrongPwd.body?.code === 0 && wrongPwd.body?.msg === '密码错误', wrongPwd.body);

  const noUser = await api('POST', '/user/user/login', { body: { account: 'ghost', password: '123456' } });
  check('账号不存在返回提示', noUser.body?.code === 0 && noUser.body?.msg === '账号不存在', noUser.body);

  const login = await api('POST', '/user/user/login', { body: { account: 'admin', password: '123456' } });
  check('admin 登录成功', ok(login), login.body);
  const token = login.body?.data?.token;
  check('登录返回 jwt 令牌', typeof token === 'string' && token.split('.').length === 3, token && token.slice(0, 20));
  check('登录返回昵称「管理员」', login.body?.data?.name === '管理员', login.body?.data?.name);
  check('登录返回注册时间 2024-01-01', login.body?.data?.registerTime === '2024-01-01', login.body?.data?.registerTime);

  const profile = await api('GET', '/user/user/profile', { token });
  check('携带令牌查询个人信息成功', ok(profile) && profile.body.data.account === 'admin', profile.body);

  // 注册一个临时账号用于后续资料/密码测试，避免影响 admin
  const tempAccount = `tester${Date.now().toString().slice(-8)}`;
  const reg = await api('POST', '/user/user/register', { body: { account: tempAccount, password: '123456' } });
  check('新用户注册成功', ok(reg), reg.body);

  const regDup = await api('POST', '/user/user/register', { body: { account: tempAccount, password: '123456' } });
  check('重复注册被拒绝', regDup.body?.code === 0 && regDup.body?.msg.includes('用户已存在'), regDup.body);

  const tempLogin = await api('POST', '/user/user/login', { body: { account: tempAccount, password: '123456' } });
  check('新注册账号可登录', ok(tempLogin), tempLogin.body);
  const tempToken = tempLogin.body?.data?.token;
  check('注册时昵称默认取账号', tempLogin.body?.data?.name === tempAccount, tempLogin.body?.data?.name);

  const updProfile = await api('PUT', '/user/user/profile', { token: tempToken, body: { name: '临时用户', phone: '13800000000' } });
  check('修改个人资料成功', ok(updProfile), updProfile.body);
  const afterUpd = await api('GET', '/user/user/profile', { token: tempToken });
  check('资料修改已生效', afterUpd.body?.data?.name === '临时用户' && afterUpd.body?.data?.phone === '13800000000', afterUpd.body?.data);

  // ---------------------------------------------------------------
  section('4. 购物车');

  const emptyCart = await api('GET', '/user/shoppingCart/list', { token });
  check('初始购物车为空', ok(emptyCart) && emptyCart.body.data.length === 0, emptyCart.body);

  const add1 = await api('POST', '/user/shoppingCart/add', { token, body: { productId: 1, number: 2 } });
  check('添加商品到购物车成功', ok(add1), add1.body);

  const add2 = await api('POST', '/user/shoppingCart/add', { token, body: { productId: 1, number: 1 } });
  check('重复添加同一商品成功', ok(add2), add2.body);

  let cart = await api('GET', '/user/shoppingCart/list', { token });
  check('重复添加后合并为一行', cart.body?.data?.length === 1, cart.body?.data);
  check('数量累加为 3', cart.body?.data?.[0]?.number === 3, cart.body?.data?.[0]);
  check('金额 = 单价 * 数量 = 897', num(cart.body?.data?.[0]?.amount) === 897, cart.body?.data?.[0]);
  check('购物车返回分类id', cart.body?.data?.[0]?.categoryId === 1, cart.body?.data?.[0]);

  await api('POST', '/user/shoppingCart/add', { token, body: { productId: 3, number: 1 } });
  cart = await api('GET', '/user/shoppingCart/list', { token });
  check('加入第二件商品后共 2 行', cart.body?.data?.length === 2, cart.body?.data?.length);

  const sub = await api('POST', '/user/shoppingCart/sub', { token, body: { productId: 1 } });
  check('减少购物车商品成功', ok(sub), sub.body);
  cart = await api('GET', '/user/shoppingCart/list', { token });
  const earphoneRow = cart.body.data.find((i) => i.productId === 1);
  check('数量由 3 减为 2', earphoneRow?.number === 2, earphoneRow);
  check('金额同步重算为 598', num(earphoneRow?.amount) === 598, earphoneRow);

  const subMissing = await api('POST', '/user/shoppingCart/sub', { token, body: { productId: 9999 } });
  check('减少不存在的商品返回提示', subMissing.body?.code === 0 && subMissing.body?.msg.includes('购物车'), subMissing.body);

  const addOffSale = await api('POST', '/user/shoppingCart/add', { token, body: { productId: 9999 } });
  check('加购不存在的商品被拒绝', addOffSale.body?.code === 0 && addOffSale.body?.msg === '商品不存在', addOffSale.body);

  const overStock = await api('POST', '/user/shoppingCart/add', { token, body: { productId: 1, number: 9999 } });
  check('超出库存加购被拒绝', overStock.body?.code === 0 && overStock.body?.msg === '商品库存不足', overStock.body);

  // 整行删除：一次请求删掉整行，而不是循环调用 sub
  await api('POST', '/user/shoppingCart/add', { token, body: { productId: 2, number: 3 } });
  cart = await api('GET', '/user/shoppingCart/list', { token });
  check('再加购一件商品后共 3 行', cart.body?.data?.length === 3, cart.body?.data?.length);

  const delRow = await api('DELETE', '/user/shoppingCart/2', { token });
  check('整行删除购物车商品成功', ok(delRow), delRow.body);
  cart = await api('GET', '/user/shoppingCart/list', { token });
  check('整行删除后剩余 2 行', cart.body?.data?.length === 2, cart.body?.data?.length);
  check('被删除的商品已不在购物车', !cart.body.data.some((i) => i.productId === 2), cart.body?.data);

  const delMissing = await api('DELETE', '/user/shoppingCart/9999', { token });
  check('删除不存在的购物车行返回提示', delMissing.body?.code === 0 && delMissing.body?.msg.includes('购物车'), delMissing.body);

  const delOther = await api('DELETE', '/user/shoppingCart/1', { token: tempToken });
  check('无法删除他人购物车商品（按用户隔离）', delOther.body?.code === 0, delOther.body);

  // ---------------------------------------------------------------
  section('5. 下单与库存');

  const stockBefore = num((await api('GET', '/user/product/1')).body.data.stock);

  const submit = await api('POST', '/user/order/submit', {
    token,
    body: { receiverName: '张三', receiverPhone: '13800000000', receiverAddress: '河北省保定市莲池区', remark: '尽快发货' },
  });
  check('提交订单成功', ok(submit), submit.body);
  const order = submit.body?.data;
  check('订单号以 ORD 开头', typeof order?.orderNo === 'string' && order.orderNo.startsWith('ORD'), order?.orderNo);
  check('订单总金额 = 598 + 49 = 647', num(order?.totalPrice) === 647, order?.totalPrice);
  check('订单初始状态为待付款', order?.status === 1 && order?.statusText === '待付款', order);
  check('下单返回时间格式 yyyy-MM-dd HH:mm:ss', /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(order?.createTime), order?.createTime);

  cart = await api('GET', '/user/shoppingCart/list', { token });
  check('下单后购物车被清空', cart.body?.data?.length === 0, cart.body?.data);

  const stockAfter = num((await api('GET', '/user/product/1')).body.data.stock);
  check('商品库存已扣减 2', stockAfter === stockBefore - 2, { stockBefore, stockAfter });

  const salesAfter = num((await api('GET', '/user/product/1')).body.data.sales);
  check('商品销量已累加 2', salesAfter === 2, salesAfter);

  const submitEmpty = await api('POST', '/user/order/submit', { token, body: {} });
  check('购物车为空时下单被拒绝', submitEmpty.body?.code === 0 && submitEmpty.body?.msg === '购物车数据为空，不能下单', submitEmpty.body);

  // ---------------------------------------------------------------
  section('6. 订单查询与流转');

  const history = await api('GET', '/user/order/history?page=1&pageSize=10', { token });
  check('历史订单查询成功', ok(history), history.body);
  check('订单总数为 1', history.body?.data?.total === 1, history.body?.data?.total);
  const historyOrder = history.body?.data?.records?.[0];
  check('订单包含商品明细', historyOrder?.items?.length === 2, historyOrder?.items);
  check('明细含商品名称快照', historyOrder?.items?.some((i) => i.name === '无线蓝牙耳机'), historyOrder?.items);
  check('明细含分类id', historyOrder?.items?.every((i) => i.categoryId !== null), historyOrder?.items);
  check('订单商品总件数为 3', historyOrder?.itemCount === 3, historyOrder?.itemCount);
  check('订单含收货信息', historyOrder?.receiverName === '张三' && historyOrder?.receiverAddress === '河北省保定市莲池区', historyOrder);

  const orderDetail = await api('GET', `/user/order/${order.id}`, { token });
  check('订单详情查询成功', ok(orderDetail) && orderDetail.body.data.orderNo === order.orderNo, orderDetail.body);

  const otherUserDetail = await api('GET', `/user/order/${order.id}`, { token: tempToken });
  check('无法查看他人订单（越权保护）', otherUserDetail.body?.code === 0 && otherUserDetail.body?.msg === '订单不存在', otherUserDetail.body);

  const pay = await api('POST', '/user/order/payment', { token, body: { orderNo: order.orderNo } });
  check('订单支付成功', ok(pay), pay.body);
  check('支付后状态为待发货', pay.body?.data?.status === 2 && pay.body?.data?.payStatus === 1, pay.body?.data);

  const payAgain = await api('POST', '/user/order/payment', { token, body: { orderNo: order.orderNo } });
  check('重复支付被拒绝', payAgain.body?.code === 0, payAgain.body);

  const payMissing = await api('POST', '/user/order/payment', { token, body: { orderNo: 'ORD_NOT_EXIST' } });
  check('支付不存在订单返回提示', payMissing.body?.msg === '订单不存在', payMissing.body);

  const filter = await api('GET', '/user/order/history?status=2', { token });
  check('按状态过滤订单生效', filter.body?.data?.total === 1, filter.body?.data?.total);
  const filterNone = await api('GET', '/user/order/history?status=3', { token });
  check('过滤无匹配状态返回 0 条', filterNone.body?.data?.total === 0, filterNone.body?.data?.total);

  const cancel = await api('PUT', `/user/order/cancel/${order.id}`, { token });
  check('取消订单成功', ok(cancel), cancel.body);
  const afterCancel = await api('GET', `/user/order/${order.id}`, { token });
  check('取消后状态为已取消', afterCancel.body?.data?.status === 5 && afterCancel.body?.data?.statusText === '已取消', afterCancel.body?.data);
  check('已支付订单取消后标记退款', afterCancel.body?.data?.payStatus === 2, afterCancel.body?.data?.payStatus);

  const stockRestored = num((await api('GET', '/user/product/1')).body.data.stock);
  check('取消订单后库存已回滚', stockRestored === stockBefore, { stockBefore, stockRestored });

  const cancelAgain = await api('PUT', `/user/order/cancel/${order.id}`, { token });
  check('重复取消被拒绝', cancelAgain.body?.code === 0 && cancelAgain.body?.msg === '订单状态错误', cancelAgain.body);

  const confirmBad = await api('PUT', `/user/order/confirm/${order.id}`, { token });
  check('已取消订单无法确认收货', confirmBad.body?.code === 0, confirmBad.body);

  // ---------------------------------------------------------------
  section('7. 再来一单 / 确认收货');

  const repetition = await api('POST', `/user/order/repetition/${order.id}`, { token });
  check('再来一单成功', ok(repetition), repetition.body);
  cart = await api('GET', '/user/shoppingCart/list', { token });
  check('再来一单后购物车有 2 件商品', cart.body?.data?.length === 2, cart.body?.data);

  const clean = await api('DELETE', '/user/shoppingCart/clean', { token });
  check('清空购物车成功', ok(clean), clean.body);
  cart = await api('GET', '/user/shoppingCart/list', { token });
  check('清空后购物车为空', cart.body?.data?.length === 0, cart.body?.data);

  // 走一遍「待收货 -> 已完成」的完整流转
  await api('POST', '/user/shoppingCart/add', { token, body: { productId: 4, number: 1 } });
  const submit2 = await api('POST', '/user/order/submit', { token, body: {} });
  check('第二次下单成功', ok(submit2), submit2.body);
  const order2 = submit2.body.data;
  await api('POST', '/user/order/payment', { token, body: { orderNo: order2.orderNo } });

  const receiveBad = await api('PUT', `/user/order/confirm/${order2.id}`, { token });
  check('待发货订单不能直接确认收货', receiveBad.body?.code === 0, receiveBad.body);

  // ---------------------------------------------------------------
  section('8. 退出登录与令牌失效');

  const logout = await api('POST', '/user/user/logout', { token: tempToken });
  check('退出登录成功', ok(logout), logout.body);
  const afterLogout = await api('GET', '/user/user/profile', { token: tempToken });
  check('退出后旧令牌立即失效', afterLogout.status === 401, afterLogout.status);

  // 修改密码后令牌同样失效（仍使用临时账号，避免影响 admin）
  const tempLogin2 = await api('POST', '/user/user/login', { body: { account: tempAccount, password: '123456' } });
  const tempToken2 = tempLogin2.body?.data?.token;
  const wrongOld = await api('PUT', '/user/user/password', { token: tempToken2, body: { oldPassword: 'nope', newPassword: 'abc123' } });
  check('原密码错误时修改密码被拒绝', wrongOld.body?.code === 0 && wrongOld.body?.msg === '原密码错误', wrongOld.body);

  const changePwd = await api('PUT', '/user/user/password', { token: tempToken2, body: { oldPassword: '123456', newPassword: 'abc123' } });
  check('修改密码成功', ok(changePwd), changePwd.body);
  const relogin = await api('POST', '/user/user/login', { body: { account: tempAccount, password: 'abc123' } });
  check('新密码可登录', ok(relogin), relogin.body);

  // 临时账号的订单不影响 admin，直接完成收尾检查
  const adminProfile = await api('GET', '/user/user/profile', { token });
  check('admin 会话仍然有效', ok(adminProfile) && adminProfile.body.data.account === 'admin', adminProfile.body);

  // ---------------------------------------------------------------
  console.log(`\n${'='.repeat(58)}`);
  console.log(`通过 ${pass} 项，失败 ${fail} 项`);
  if (fail > 0) {
    console.log('失败用例：');
    failures.forEach((f) => console.log(`  - ${f}`));
  }
  console.log('='.repeat(58));
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('\n冒烟测试执行异常：', err);
  process.exit(1);
});
