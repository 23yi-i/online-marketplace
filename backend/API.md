# 在线商城后端接口文档（C 端）

> 技术栈对齐 `Smart-ordering-system`：Spring Boot 2.7.3 + MyBatis + MySQL + Redis + JWT + Knife4j + PageHelper + Druid + FastJSON + Lombok，Maven 多模块。
> 统一前缀 `/user`，服务端口 **8081**（8080 留给苍穹外卖 `Smart-ordering-system`，两者 `/user/**` 路径大量重名），Knife4j 文档地址 `http://localhost:8081/doc.html`。

---

## 1. 通用约定

### 1.1 统一响应体

```json
{ "code": 1, "msg": null, "data": {} }
```

| 字段 | 说明 |
|------|------|
| `code` | `1` 成功；`0` 失败（业务异常 / 参数错误 / 未登录） |
| `msg`  | 失败原因，成功时为 `null` |
| `data` | 业务数据，可为对象、数组或 `null` |

### 1.2 认证

登录成功后返回 `token`。除白名单接口外，所有接口需在请求头携带：

```
authentication: <token>
```

- token 无效 / 过期 / 已登出 → HTTP `401`，响应体 `{"code":0,"msg":"用户未登录","data":null}`。
- 前端收到 401 应清空登录态并跳转 `/user`。

**白名单（无需 token）**

| 方法 | 路径 |
|------|------|
| POST | `/user/user/login` |
| POST | `/user/user/register` |
| GET  | `/user/category/list` |
| GET  | `/user/product/list` |
| GET  | `/user/product/{id}` |
| GET  | `/user/product/hot` |

### 1.3 序列化约定

- `LocalDateTime` → `"yyyy-MM-dd HH:mm:ss"`，`LocalDate` → `"yyyy-MM-dd"`，`LocalTime` → `"HH:mm:ss"`。
- `BigDecimal` → JSON 数字（如 `299.00` 输出为 `299.00`）；前端解析时统一用 `Number(...)` 兜底。
- 请求体为 JSON，`Content-Type: application/json`。

### 1.4 分页

请求：`page`（默认 1）、`pageSize`（默认 10）。
响应 `data` 固定为 `PageResult`：

```json
{ "total": 4, "records": [] }
```

---

## 2. 用户模块 `/user/user`

### 2.1 登录

`POST /user/user/login` — 免登录

请求体：
```json
{ "account": "admin", "password": "123456" }
```

响应 `data`（`UserLoginVO`）：
```json
{
  "id": 1,
  "account": "admin",
  "name": "管理员",
  "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=admin&backgroundColor=b6e3f4",
  "registerTime": "2024-01-01",
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

失败：账号不存在 → `账号不存在`；密码错误 → `密码错误`；账号被禁用 → `账号被锁定`。

### 2.2 注册

`POST /user/user/register` — 免登录

请求体：
```json
{ "account": "tom", "password": "123456", "name": "汤姆" }
```
`name` 可省略，省略时默认取 `account`。

响应 `data`：`null`。账号重复 → `用户已存在`。

### 2.3 查询当前用户信息

`GET /user/user/profile` — 需 token

响应 `data`（`UserVO`）：
```json
{ "id": 1, "account": "admin", "name": "管理员", "avatar": "...", "registerTime": "2024-01-01" }
```

### 2.4 修改个人资料

`PUT /user/user/profile` — 需 token

请求体（字段均可选）：
```json
{ "name": "新昵称", "avatar": "https://..." }
```

响应 `data`：`null`。

### 2.5 修改密码

`PUT /user/user/password` — 需 token

请求体：
```json
{ "oldPassword": "123456", "newPassword": "654321" }
```

响应 `data`：`null`。旧密码错误 → `原密码错误`。

### 2.6 退出登录

`POST /user/user/logout` — 需 token

响应 `data`：`null`。服务端删除 Redis 中的 token，旧 token 立即失效。

---

## 3. 分类模块 `/user/category`

### 3.1 分类列表

`GET /user/category/list` — 免登录

响应 `data`（`CategoryVO[]`）：
```json
[
  { "id": 1, "name": "数码产品", "sort": 1, "status": 1, "productCount": 2 },
  { "id": 2, "name": "日用百货", "sort": 2, "status": 1, "productCount": 2 }
]
```

---

## 4. 商品模块 `/user/product`

### 4.1 商品分页查询

`GET /user/product/list?categoryId=1&name=耳机&page=1&pageSize=10&sort=sales` — 免登录

| 参数 | 必填 | 说明 |
|------|------|------|
| `categoryId` | 否 | 分类 id，不传为全部 |
| `name` | 否 | 商品名模糊查询 |
| `page` / `pageSize` | 否 | 分页，默认 1 / 10 |
| `sort` | 否 | `price_asc` 价格升序、`price_desc` 价格降序、`sales` 销量降序，默认按 `sort` 字段升序 |

响应 `data`（`PageResult`，`records` 为 `ProductVO[]`）：
```json
{
  "total": 2,
  "records": [
    {
      "id": 1,
      "name": "无线蓝牙耳机",
      "price": 299.00,
      "image": "https://images.unsplash.com/...",
      "description": "主动降噪，30 小时续航",
      "categoryId": 1,
      "categoryName": "数码产品",
      "stock": 100,
      "sales": 0,
      "status": 1
    }
  ]
}
```

### 4.2 商品详情

`GET /user/product/{id}` — 免登录

响应 `data`：`ProductVO`（结构同上）。不存在 → `商品不存在`；已下架 → `商品已下架`。

### 4.3 热销商品

`GET /user/product/hot?limit=8` — 免登录

响应 `data`：`ProductVO[]`，按 `sales` 倒序取前 `limit` 条（默认 8）。

---

## 5. 购物车模块 `/user/shoppingCart`

> 购物车数据落库，按 `userId` 隔离，服务端计算金额。

### 5.1 添加购物车

`POST /user/shoppingCart/add` — 需 token

请求体：
```json
{ "productId": 1, "number": 1 }
```
`number` 可省略，默认 1。已存在则数量累加。库存不足 → `商品库存不足`。

响应 `data`：`null`。

### 5.2 减少购物车商品

`POST /user/shoppingCart/sub` — 需 token

请求体：
```json
{ "productId": 1 }
```
数量为 1 时删除该行，否则数量减 1。

响应 `data`：`null`。

### 5.3 查看购物车

`GET /user/shoppingCart/list` — 需 token

响应 `data`（`CartItemVO[]`）：
```json
[
  {
    "id": 1,
    "productId": 1,
    "name": "无线蓝牙耳机",
    "image": "https://...",
    "price": 299.00,
    "number": 2,
    "amount": 598.00,
    "categoryId": 1
  }
]
```
`amount = price * number`（服务端计算）。

### 5.4 删除购物车整行

`DELETE /user/shoppingCart/{productId}` — 需 token

一次请求删除整行商品（不做循环调用）。响应 `data`：`null`。行不存在 → `购物车中不存在该商品`。

### 5.5 清空购物车

`DELETE /user/shoppingCart/clean` — 需 token

响应 `data`：`null`。

---

## 6. 订单模块 `/user/order`

### 6.1 提交订单

`POST /user/order/submit` — 需 token

请求体（字段均可选）：
```json
{
  "receiverName": "张三",
  "receiverPhone": "13800000000",
  "receiverAddress": "河北省保定市莲池区",
  "remark": "尽快发货"
}
```

行为：读取当前用户购物车 → 校验非空 → 校验并扣减库存（Redisson 分布式锁 + 事务）→ 生成订单与明细 → 清空购物车。

响应 `data`（`OrderSubmitVO`）：
```json
{ "id": 1, "orderNo": "ORD202609092130124839", "totalPrice": 598.00, "createTime": "2026-09-09 21:30:12", "status": 1, "statusText": "待付款" }
```

异常：购物车为空 → `购物车数据为空，不能下单`；库存不足 → `商品库存不足`。

### 6.2 支付订单（模拟）

`POST /user/order/payment` — 需 token

请求体：
```json
{ "orderNo": "ORD202609092130124839" }
```

响应 `data`（`OrderPaymentVO`）：
```json
{ "orderNo": "ORD202609092130124839", "payStatus": 1, "payTime": "2026-09-09 21:31:00", "status": 2, "statusText": "待发货" }
```

异常：订单不存在 → `订单不存在`；状态非待付款 → `订单状态错误`。

### 6.3 历史订单分页

`GET /user/order/history?page=1&pageSize=10&status=` — 需 token

| 参数 | 必填 | 说明 |
|------|------|------|
| `page` / `pageSize` | 否 | 默认 1 / 10 |
| `status` | 否 | 订单状态过滤 |

响应 `data`（`PageResult`，`records` 为 `OrderVO[]`）：
```json
{
  "total": 1,
  "records": [
    {
      "id": 1,
      "orderNo": "ORD202609092130124839",
      "status": 2,
      "statusText": "待发货",
      "totalPrice": 598.00,
      "payStatus": 1,
      "payTime": "2026-09-09 21:31:00",
      "createTime": "2026-09-09 21:30:12",
      "receiverName": "张三",
      "receiverPhone": "13800000000",
      "receiverAddress": "河北省保定市莲池区",
      "remark": "尽快发货",
      "itemCount": 2,
      "items": [
        {
          "id": 1,
          "productId": 1,
          "name": "无线蓝牙耳机",
          "image": "https://...",
          "price": 299.00,
          "number": 2,
          "amount": 598.00,
          "categoryId": 1
        }
      ]
    }
  ]
}
```

### 6.4 订单详情

`GET /user/order/{id}` — 需 token

响应 `data`：单个 `OrderVO`。订单不属于当前用户 → `订单不存在`。

### 6.5 取消订单

`PUT /user/order/cancel/{id}` — 需 token

仅待付款 / 待发货可取消；取消后回滚库存。响应 `data`：`null`。状态不允许 → `订单状态错误`。

### 6.6 确认收货

`PUT /user/order/confirm/{id}` — 需 token

仅待收货（`status=3`）可确认，确认后 `status=4` 已完成。响应 `data`：`null`。

### 6.7 再来一单

`POST /user/order/repetition/{id}` — 需 token

把该订单的商品明细重新加入购物车。响应 `data`：`null`。

---

## 7. 订单状态字典

| status | 含义 | statusText |
|--------|------|-----------|
| 1 | 待付款 | 待付款 |
| 2 | 待发货 | 待发货 |
| 3 | 待收货 | 待收货 |
| 4 | 已完成 | 已完成 |
| 5 | 已取消 | 已取消 |

`payStatus`：`0` 未支付，`1` 已支付。

### 状态由谁驱动

```
待付款 ──用户支付──▶ 待发货 ──发货──▶ 待收货 ──用户确认收货──▶ 已完成
   │                    │
   └──超时未支付────────┴──▶ 已取消（并回滚库存）
      （定时任务）              （用户主动取消 / 定时任务）
```

- **发货**（待发货 → 待收货）在业务上属于管理端动作。本项目目前只实现了 C 端，
  因此改由定时任务模拟：`mall.order.auto-ship-enabled` 为 `true` 时，
  已支付订单在 `auto-ship-delay-minutes` 分钟后自动发货。
  发货逻辑位于 `OrderService#ship(Long)`，接入管理端后关闭该开关、由管理端接口调用同一方法即可。
- **超时未支付自动取消**：下单超过 `mall.order.pay-timeout-minutes` 分钟仍未支付，
  由定时任务自动取消并回滚库存与销量，取消原因记为「超时未支付，系统自动取消」。

> 提示：在定时任务把订单推进到「待收货」之前，调用 `PUT /user/order/confirm/{id}` 会返回
> `订单状态错误`，这是预期行为。

---

## 8. 前端对接映射

前端 `IProduct` / `ICartItem` / `IOrder`（`src/mock/products.ts`、`src/stores/*`）与后端 VO 的映射关系：

| 前端字段 | 后端来源 |
|---------|---------|
| `IProduct.id` | `String(ProductVO.id)` |
| `IProduct.name` | `ProductVO.name` |
| `IProduct.price` | `Number(ProductVO.price)` |
| `IProduct.categoryId` | `String(ProductVO.categoryId)` |
| `IProduct.imageUrl` | `ProductVO.image` |
| `ICartItem.count` | `CartItemVO.number` |
| `IOrder.orderNo` | `OrderVO.orderNo` |
| `IOrder.createTime` | `OrderVO.createTime` |
| `IOrder.totalPrice` | `Number(OrderVO.totalPrice)` |
| `IOrder.items` | `OrderVO.items` → `ICartItem[]` |

前端前端路由 `/category1` `/category2` 分别对应后端 `categoryId=1`（数码产品）、`categoryId=2`（日用百货）。

前端开发服务器通过 Vite 代理把 `/api` 转发到 `http://localhost:8081`（去掉 `/api` 前缀）。

---

## 9. 种子数据

| 分类 id | 名称 | sort |
|--------|------|------|
| 1 | 数码产品 | 1 |
| 2 | 日用百货 | 2 |

| 商品 id | 名称 | 价格 | 分类 | 库存 |
|--------|------|------|------|------|
| 1 | 无线蓝牙耳机 | 299.00 | 1 | 100 |
| 2 | 智能手表 | 899.00 | 1 | 50 |
| 3 | 纯棉毛巾套装 | 49.00 | 2 | 200 |
| 4 | 保温杯 | 79.00 | 2 | 150 |

| 账号 | 密码 | 昵称 |
|------|------|------|
| admin | 123456 | 管理员 |

> 密码在数据库中存 MD5 摘要，前端提交明文，服务端 `DigestUtils.md5DigestAsHex` 比对。
