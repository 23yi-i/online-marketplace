# Vue3 在线购物系统

基于 Vue 3 + Vite + Pinia + Vue Router + Sass 的完整在线购物系统演示项目。

## 技术栈

- **Vue 3** - Composition API + `defineComponent` + `setup()` 函数
- **Vite** - 构建工具
- **Vue Router 4** - 路由管理（嵌套路由 + 路由守卫）
- **Pinia** - 状态管理（3 个仓库 + 持久化插件）
- **pinia-plugin-persistedstate** - Pinia 数据持久化
- **Sass/SCSS** - 样式预处理

> 组件采用 `defineComponent` + 字符串模板 + setup 函数的纯 TS 形式，兼容所有 Vite 构建环境。模板在运行时由 Vue 完整版编译。

## 功能特性

### 路由系统
- 一级路由：`/user`、`/products`、`/orders`
- 二级嵌套路由：`/products/category1`、`/products/category2`
- 重定向：`/` → `/products`，`/products` → `/products/category1`
- 全局路由守卫：未登录拦截 + 已登录跳转

### Pinia 仓库
1. **user 仓库** - 登录状态、用户信息、登录/登出方法
2. **cart 仓库** - 购物车列表、总数/总价计算属性、增删清空方法
3. **order 仓库** - 订单列表、创建订单方法
- 全部开启 localStorage 持久化

### 组件
- **Modal** - 通用弹窗（slot 插槽）
- **LoginForm** - 登录表单（`$emit` 子传父）
- **UserInfo** - 用户信息展示
- **GoodsCard** - 商品卡片（props 父传子）
- **CartDrawer** - 购物车抽屉
- **OrderItem** - 订单条目（展开/收起明细）

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npx vite --config vite.vue.config.ts
```

### 浏览器访问
打开 http://localhost:5173

## 测试账号

- 账号：`admin`
- 密码：`123456`

## 项目结构

```
src/
├── components/          # 组件（.ts + .scss）
│   ├── NavBar.ts        # 顶部导航栏
│   ├── NavBar.scss
│   ├── Modal.ts         # 通用弹窗
│   ├── Modal.scss
│   ├── LoginForm.ts     # 登录表单
│   ├── LoginForm.scss
│   ├── UserInfo.ts      # 用户信息
│   ├── UserInfo.scss
│   ├── GoodsCard.ts     # 商品卡片
│   ├── GoodsCard.scss
│   ├── CartDrawer.ts    # 购物车抽屉
│   ├── CartDrawer.scss
│   ├── OrderItem.ts     # 订单条目
│   └── OrderItem.scss
├── views/               # 页面视图（.ts + .scss）
│   ├── User.ts          # 用户中心页
│   ├── User.scss
│   ├── Products.ts      # 商品页（父路由）
│   ├── Products.scss
│   ├── Category1.ts     # 数码产品分类
│   ├── Category2.ts     # 日用百货分类
│   ├── Category.scss
│   ├── Orders.ts        # 订单列表页
│   └── Orders.scss
├── stores/              # Pinia 仓库
│   ├── user.ts          # 用户仓库
│   ├── cart.ts          # 购物车仓库
│   └── order.ts         # 订单仓库
├── router/              # 路由
│   └── index.ts         # 路由配置 + 守卫
├── mock/                # Mock 数据
│   ├── user.ts          # 用户数据
│   └── products.ts      # 商品数据
├── styles/              # 样式
│   ├── variables.scss   # SCSS 变量
│   └── global.scss      # 全局样式
├── App.ts               # 根组件
├── App.scss
├── main.ts              # 入口文件
└── env.d.ts             # 类型声明
```

## 交互流程

1. 进入首页 → 未登录 → 自动跳转 `/user` 并提示"请先登录"
2. 输入 admin/123456 → 登录成功 → 跳转商品页
3. 切换分类（数码产品 / 日用百货）→ 浏览商品
4. 点击"加入购物车" → 商品加入购物车
5. 点击右上角购物车图标 → 打开购物车抽屉
6. 查看购物车 → 可删除商品 / 结算下单
7. 结算下单 → 生成订单 → 跳转订单页
8. 订单页 → 点击订单展开查看商品明细
9. 用户中心 → 已登录展示信息 / 退出登录
