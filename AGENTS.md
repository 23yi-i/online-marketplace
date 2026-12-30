# Vue3 在线购物系统 - 需求拆解文档

## 产品概述

- **产品类型**: 电商购物系统（B2C 消费者前台）
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 在线购物消费者
- **核心价值**: 提供完整的商品浏览、购物车管理、订单查看的在线购物体验
- **界面语言**: 中文
- **主题偏好**: 浅色（整体简洁现代，顶部导航深色）
- **导航模式**: 路径导航
- **导航布局**: Topbar（消费者前台，顶部导航栏）

---

## 页面结构总览

> **说明**：此表为页面生成的唯一数据源，包含所有页面（一级+二级）

| 页面名称 | 文件名 | 路由 | 页面类型 | 入口来源 |
|---------|-------|------|---------|---------|
| 用户中心页 | `UserPage.vue` | `/user` | 一级 | 导航 |
| 商品页（父路由） | `ProductsPage.vue` | `/products` | 一级 | 导航 |
| 数码产品分类 | `Category1Page.vue` | `/products/category1` | 二级（嵌套） | 商品页 → 顶部分类导航 |
| 日用百货分类 | `Category2Page.vue` | `/products/category2` | 二级（嵌套） | 商品页 → 顶部分类导航 |
| 订单列表页 | `OrdersPage.vue` | `/orders` | 一级 | 导航 |

> **路由重定向规则**：
> - 根路径 `/` 重定向到 `/products`
> - `/products` 默认重定向到 `/products/category1`
> - 未登录访问需登录页面 → 跳转 `/user` 并提示
> - 已登录访问 `/user` → 跳转 `/products`

---

## 页面布局建议

- **布局模式**: 顶部导航 + 主内容区（经典电商 Topbar 布局）
- **视觉重心**: 商品展示区（网格卡片）为核心视觉重心
- **结果承载区**:
  - 购物车：右侧抽屉（CartDrawer），展示已选商品列表和结算信息
  - 订单：列表式布局，支持展开查看明细
  - 空状态：订单页无订单时展示空状态提示

---

## 导航配置

> **说明**：此表为导航生成的数据源，路由需与页面结构总览一致

- **导航布局**: Topbar（顶部固定，深色背景）
- **导航项**（仅一级页面）:

| 导航文字 | 路由 | 图标(可选) |
|---------|------|-----------|
| 用户中心 | `/user` | User |
| 商品 | `/products` | ShoppingBag |
| 订单 | `/orders` | Receipt |

> **补充**：商品页右上角有购物车图标（非导航项，页面内元素），显示购物车商品数量徽标

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| 用户登录验证 | demo-mock | `src/mock/user.ts` 中硬编码 admin/123456 账号，前端比对 | ✅ 本身就是 mock |
| 用户信息持久化 | local-persist | Pinia user store + pinia-plugin-persistedstate，localStorage 存储登录态和用户信息 | 无 |
| 商品列表数据 | demo-mock | `src/mock/products.ts` 中定义 4 个商品（2 个分类各 2 个） | ✅ 本身就是 mock |
| 购物车数据持久化 | local-persist | Pinia cart store + 持久化插件，localStorage 存储 cartList | 无 |
| 订单数据持久化 | local-persist | Pinia order store + 持久化插件，localStorage 存储 orderList | 无 |
| 订单创建操作 | demo-mock + local-persist | 前端生成订单号 + 时间戳，写入 order store，清空购物车 | ✅ 纯前端 mock 逻辑 |

> 类型选择说明：用户明确要求"全部使用 Mock 本地模拟数据，无需后端接口"，且 Pinia 需开启数据持久化，因此商品/用户为 demo-mock，购物车/订单/登录态为 local-persist。

> ⚠️ **更新（已接入真实后端）**：上表描述的是最初的纯前端原型方案。后续需求变更为「按 `Smart-ordering-system` 的技术栈补齐后端」，因此数据来源已改为真实接口，上表中除「用户信息持久化」外均已废弃：
>
> | 数据/操作 | 当前实现 |
> |---|---|
> | 用户登录/注册 | `POST /user/user/login`、`POST /user/user/register`，服务端校验并签发 JWT |
> | 登录态持久化 | Pinia user store + `pinia-plugin-persistedstate`（key `vue-shop-user`）持久化 `isLogin`/`userInfo`/`token` |
> | 商品/分类数据 | `GET /user/category/list`、`GET /user/product/list`、`GET /user/product/{id}` |
> | 购物车 | 服务端落库，`/user/shoppingCart/*`，本地不再持久化 |
> | 订单 | 服务端落库，`/user/order/*`，本地不再持久化 |
> | 订单号 | 由服务端生成（`ORD` + 时间戳 + 随机数） |
>
> `src/mock/` 目录已删除；所有请求统一走 `src/api/`（原生 `fetch`，无第三方依赖），开发环境由 Vite 代理 `/api` → `http://localhost:8081`。
> **端口说明**：商城后端固定 **8081**。苍穹外卖 `Smart-ordering-system` 占用 8080，且其 C 端接口同样位于 `/user/**`，与本项目有 10 个路径完全重名（如 `/user/user/login`、`/user/category/list`、`/user/shoppingCart/*`、`/user/order/*`），因此两个后端不可同时监听同一端口，否则前端会静默拿到错误实现的数据。
> 后端代码位于 `backend/`，接口契约见 `backend/API.md`，启动说明见 `backend/README.md`。
>
> 另注：`src/views/*.ts` 与 `src/components/*.ts`（选项式 API 版本）才是当前真正渲染的组件，`router/index.ts` 直接按显式 `.ts` 路径导入；同名 `.vue` 文件为未被引用的并存副本，两者均已同步改造。

---

## Pinia 仓库规划

### 1. user 仓库

| 项目 | 内容 |
|------|------|
| **state** | `isLogin: boolean`、`userInfo: { name, avatar, registerTime }` |
| **actions** | `login(account, password)` 验证账号密码并设置登录态、`logout()` 清除登录态 |
| **getters** | 无 |
| **持久化** | 是，存储 isLogin + userInfo |

### 2. cart 仓库

| 项目 | 内容 |
|------|------|
| **state** | `cartList: Array<{ id, name, price, image, count, categoryId }>` |
| **getters** | `totalCount`（商品总数累加）、`totalPrice`（总价累加，保留 2 位小数） |
| **actions** | `addCart(goods)`（存在则数量+1，不存在则 push）、`delCart(id)`（按 id 删除）、`clearCart()`（清空数组） |
| **持久化** | 是，存储 cartList |

### 3. order 仓库

| 项目 | 内容 |
|------|------|
| **state** | `orderList: Array<{ orderNo, createTime, totalPrice, items }>` |
| **getters** | 无 |
| **actions** | `createOrder(items, totalPrice)`（生成订单号 + 时间戳，unshift 到列表） |
| **持久化** | 是，存储 orderList |

---

## 组件规划

### 公共组件

| 组件名 | 文件名 | 通信方式 | 说明 |
|-------|-------|---------|------|
| Modal | `Modal.vue` | slot 默认插槽 | 通用弹窗：遮罩层 + 标题 + 关闭按钮 + 内容插槽 |

### 业务组件

| 组件名 | 文件名 | 通信方式 | 说明 |
|-------|-------|---------|------|
| LoginForm | `LoginForm.vue` | `$emit('login', { account, password })` 子传父 | 登录表单：账号、密码、登录按钮 |
| UserInfo | `UserInfo.vue` | `$emit('logout')` 子传父 | 用户信息：头像、用户名、注册时间、退出按钮 |
| GoodsCard | `GoodsCard.vue` | `props: { goods }` 父传子 | 商品卡片：图片、名称、价格、加入购物车按钮 |
| CartDrawer | `CartDrawer.vue` | Pinia cart store | 购物车抽屉：商品列表、数量、总价、删除、结算下单 |
| OrderItem | `OrderItem.vue` | `props: { order }` 父传子 | 订单条目：订单号、时间、总价，点击展开商品明细 |

---

## 功能列表

### 页面：用户中心页 `/user`

- **页面目标**: 提供用户登录入口和已登录用户的信息展示
- **功能点**:
  - **登录表单展示**: 未登录状态展示 LoginForm 组件，包含账号输入框、密码输入框、登录按钮
  - **登录验证与跳转**: 点击登录后调用 user store 的 login 方法，验证 admin/123456，成功后跳转到 /products，失败提示账号或密码错误
  - **用户信息展示**: 已登录状态展示 UserInfo 组件，显示头像、用户名、注册时间
  - **退出登录**: 点击退出按钮调用 user store 的 logout 方法，清除登录态，停留在 /user 页展示登录表单

### 页面：商品页 `/products`（父路由）

- **页面目标**: 提供商品分类浏览和购物车入口
- **功能点**:
  - **分类导航切换**: 顶部两个分类标签（数码产品 / 日用百货），点击切换二级路由，激活态高亮
  - **购物车图标与徽标**: 右上角购物车图标，显示 cart store 的 totalCount 数量徽标
  - **购物车抽屉**: 点击购物车图标弹出 CartDrawer 右侧抽屉，展示购物车商品列表
  - **二级路由挂载**: 主内容区通过 `<router-view>` 挂载分类商品列表

### 页面：数码产品分类 `/products/category1` & 日用百货分类 `/products/category2`

- **页面目标**: 展示对应分类的商品卡片网格
- **功能点**:
  - **商品列表渲染**: 从 mock 数据中筛选对应 categoryId 的商品，网格布局展示 GoodsCard 组件
  - **加入购物车**: 点击商品卡片的"加入购物车"按钮，调用 cart store 的 addCart 方法，toast 提示添加成功

### 页面：订单列表页 `/orders`

- **页面目标**: 展示用户的历史订单
- **功能点**:
  - **订单列表展示**: 遍历 order store 的 orderList，渲染 OrderItem 组件
  - **订单展开/收起**: 点击 OrderItem 展开查看商品明细（商品名称、数量、单价），再次点击收起
  - **空状态提示**: 订单列表为空时展示空状态插画和文字提示
  - **订单信息展示**: 每个订单显示订单号（自动生成）、下单时间、总价

### 全局：路由守卫

- **登录拦截守卫**: 全局 beforeEach 守卫，判断目标路由是否需要登录（meta.requiresAuth）
  - 未登录访问需登录页面 → 跳转 `/user` 并 toast 提示"请先登录"
  - 已登录访问 `/user` → 跳转 `/products`
  - 其他情况正常通行

---

## Mock 数据规范

### 用户数据

```
账号: admin
密码: 123456
用户信息:
  - name: "管理员"
  - avatar: 占位头像 URL
  - registerTime: "2024-01-01"
```

### 商品分类

| 分类 ID | 分类名称 |
|---------|---------|
| category1 | 数码产品 |
| category2 | 日用百货 |

### 商品列表（4 个）

| id | 名称 | 价格 | 分类 ID |
|----|------|------|---------|
| 1 | 无线蓝牙耳机 | 299 | category1 |
| 2 | 智能手表 | 899 | category1 |
| 3 | 纯棉毛巾套装 | 49 | category2 |
| 4 | 保温杯 | 79 | category2 |

> 商品图片使用占位图 URL（如 picsum.photos 或纯色占位）

---

## 样式规范

- **顶部导航栏**: 深色背景（#1a1a2e 或类似深色），白色文字，激活态高亮（品牌色下划线或背景）
- **商品卡片**: 圆角 8px，阴影 hover 效果，图片等比缩放
- **网格布局**: CSS Grid，响应式（桌面 4 列、平板 3 列、手机 2 列）
- **按钮样式**: 主按钮（品牌色背景 + 白色文字 + 圆角），次按钮（边框 + 文字色）
- **间距规范**: 统一使用 8px 基准间距（8 / 16 / 24 / 32）
- **整体风格**: 简洁现代，留白充足，层次清晰

---

## 技术栈确认

| 技术 | 版本/说明 |
|------|----------|
| 构建工具 | Vite |
| 框架 | Vue 3 + Composition API + `<script setup>` |
| 路由 | Vue Router 4（嵌套路由 + 路由守卫） |
| 状态管理 | Pinia（3 个 store） + pinia-plugin-persistedstate（持久化） |
| 样式 | Sass（SCSS 语法） |
| 数据 | 本地 Mock，无后端 |

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Free Direction —— 无参考材料，按电商购物场景语义自主设计
- **核心情绪 / 应用类型**: 轻量在线购物体验，清晰的商品浏览与流畅的下单流程
- **独特记忆点**: 深色顶栏 + 珊瑚橙主按钮的高对比锚点，购物车角标与抽屉滑入形成即时反馈闭环

## 2. Art Direction

- **方向名**: 清爽电商
- **Design Style**: Flat Design + Soft Rounded —— 商品浏览需要干净无干扰的视觉基底，柔和圆角降低交易压迫感
- **DNA 参数**: 圆角 rounded-lg / 阴影 shadow-sm 卡片、shadow-md 弹层 / 间距 gap-4 p-6 / 字体方向 无衬线现代清晰 / 装饰手法 纯色块 + 细边框 + 微渐变按钮
- **应用类型**: Tool / E-commerce Catalog —— 顶部导航 + 分类切换 + 网格商品流

## 3. Color System

**色彩关系**: 珊瑚橙主色 + 极浅橙反馈底 + 冷白中性背景 + 深墨文字，深色顶栏形成顶部锚点
**配色设计理由**: 珊瑚橙承担"加入购物车""结算"等转化型 CTA 与品牌识别；冷白底保证商品图不偏色；深色顶栏提供导航安全感与品牌区隔；accent 用浅灰承接 hover 与选中态，避免主色泛滥
**主色推导**: 从电商"购买冲动 + 温暖可信"语义出发，选 HSL 16° 高饱和中明度的珊瑚橙，比正红更友好、比纯橙更精致，适配购物场景的转化情绪
**使用比例**: 60% 中性（bg/card/text/border）/ 30% 辅助（accent 与浅底）/ 10% primary；primary 仅用于主按钮、购物车角标、激活态 tab，icon 与边框用中性色

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(210 20% 98%) | 页面背景，微冷白突出商品 |
| card | `--card` | `bg-card` | hsl(0 0% 100%) | 商品卡片、表单、弹层承载面 |
| text | `--foreground` | `text-foreground` | hsl(222 20% 14%) | 标题与正文，深墨高对比 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(215 12% 45%) | 价格说明、辅助元信息 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(16 90% 55%) | 主 CTA、购物车角标、激活态 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(0 0% 100%) | 主按钮上的文字图标 |
| accent | `--accent` | `bg-accent` | hsl(210 15% 94%) | hover/focus 浅底、选中浅底 |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(222 20% 14%) | accent 上的文字与图标 |
| border | `--border` | `border-border` | hsl(214 15% 88%) | 卡片、输入框、菜单边界 |

**语义色提示**: 成功 hsl(142 60% 45%) —— bg: hsl(142 70% 96%) / border: hsl(142 55% 85%) / text: hsl(142 65% 32%)；错误 hsl(0 75% 55%) —— bg: hsl(0 80% 97%) / border: hsl(0 70% 88%) / text: hsl(0 70% 42%)；饱和度与 primary 对齐 ±10%，避免状态色刺眼抢戏

## 4. 字体与节奏

- **font-display**: Noto Sans SC —— 中文商品名与价格清晰易读，现代无衬线契合电商简洁感
- **font-body**: Noto Sans SC —— 正文、按钮、表单统一字体，保持视觉一致性
- **字号**: H1 text-3xl；H2 text-xl；商品名 text-base；价格 text-lg font-semibold；muted text-sm
- **圆角**: 中（rounded-lg）—— 卡片、按钮、输入框统一 8px 圆角，亲和不幼稚

## 5. 全局布局契约

- **Reference Layout Use**: 按需求结构推导
- **Page / Section Order**: 顶部深色导航栏（用户中心 / 商品 / 订单 + 购物车图标）→ 分类 tab 切换 → 商品网格 / 订单列表 / 用户中心内容
- **Standard Content Zone**: max-w-6xl + `mx-auto`，适配商品网格 2-4 列响应式
- **Shell / Frame Alignment**: 内容容器与导航同宽对齐，顶栏全宽但内部内容受 max-w-6xl 约束
- **Padding & Rhythm**: `px-4 md:px-6 lg:px-8 py-6 md:py-8`，垂直间距 8px 倍数
- **Full-bleed Zones**: 顶部导航栏全宽深色背景，内部链接与图标受内容区约束
- **Local Narrowing**: 登录表单、用户信息卡片收窄至 max-w-md 居中
- **Overflow Strategy**: 购物车抽屉固定右侧 380px 宽，内部列表 overflow-y-auto
- **Flexibility Boundary**: 允许移动端商品网格列数 1→2→4 渐变、卡片内边距微调；不允许切换主色、圆角或阴影语言

## 6. 视觉与动效

- **装饰**: 纯色块 + 细描边 + 微渐变按钮高光
- **阴影/边界**: 轻 —— 卡片 shadow-sm，弹层/抽屉 shadow-md，边框 1px solid border
- **动效**: 克制 —— 按钮 hover 轻微上浮 + 颜色加深；购物车抽屉右侧滑入 200ms ease；角标数字变化带轻微缩放

## 7. 组件原则

- 按钮、输入框、卡片、菜单项必须有 Default / Hover / Active / Focus-visible / Disabled 状态
- Primary 按钮用于"加入购物车""结算下单""登录"；次级操作用 outline 或 ghost 样式
- 商品卡片 hover 时阴影加深 + 轻微上移，图片保持 4:3 比例不变形
- 空状态（无订单、购物车为空）用图标 + 文字 + 次级按钮引导，延续同一视觉语言
- 购物车角标用 primary 实底 + 白色数字，超出 99 显示 99+

## 8. Image Direction

- **Image Role**: 商品展示图（GoodsCard 主视觉）
- **Image Art Direction**: 干净的产品摄影风格，纯白或浅灰渐变背景，柔和顶光，主体居中略偏下，保留少量投影增加真实感；数码产品突出金属/玻璃质感，日用百货突出织物/哑光质感；整体色温中性偏暖，与珊瑚橙主色协调
- **Image Prompt Keywords**: product photography, clean white background, soft studio lighting, minimal shadow, centered composition, high detail, warm neutral tone, digital device texture, daily object matte finish
- **Image Avoidance**: 避免花哨背景、过度 PS 合成感、电商主图风大字标价格、多物体杂乱堆叠、低分辨率模糊图

## 9. Anti-patterns

- **Split personality**: 登录页一套色、商品页一套色、订单页又一套；全站共享珊瑚橙 + 冷白 + 深墨的统一系统
- **Primary everywhere**: 主色铺满按钮、tab、图标、边框、链接；按 60-30-10 把 primary 收回到 CTA 与角标
- **Card bloat**: 商品卡片堆太多信息和装饰；只保留图片、名称、价格、加购按钮四要素
- **Invisible interaction**: hover 做了 focus-visible 丢了；所有可交互元素必须有键盘可见轮廓
- **Drawer chaos**: 购物车抽屉宽度随意、无遮罩、无关闭按钮；固定 380px 宽 + 半透明遮罩 + 右上角关闭
- **Status color scream**: 成功/错误色饱和度远高于主色；语义色饱和度与 primary 对齐 ±10%