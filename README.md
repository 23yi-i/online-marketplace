# 在线购物系统

一个基于前后端分离架构开发的在线购物系统，包含用户管理、商品管理、购物车、订单管理等功能。项目采用 Vue 3 作为前端框架，Java Spring Boot 作为后端框架，实现了从商品浏览、加入购物车到订单创建的基本购物流程。

## 一、技术栈

### 前端

| 技术 | 用途 |
|---|---|
| Vue 3 | 前端框架 |
| TypeScript | 类型支持 |
| Vite | 项目构建与开发工具 |
| Vue Router | 页面路由管理 |
| Pinia | 全局状态管理 |
| pinia-plugin-persistedstate | 状态持久化 |
| Sass / SCSS | 样式预处理 |

### 后端

| 技术 | 用途 |
|---|---|
| Java | 后端开发语言 |
| Spring Boot 2.7.3 | 后端应用框架 |
| Maven | 项目构建与依赖管理 |
| MyBatis | 数据持久层框架 |
| MySQL | 关系型数据库 |
| Redis | 缓存与 Token 管理 |
| Spring Cache | 缓存管理 |
| Spring AOP | 公共逻辑处理 |
| JWT | 用户身份认证 |
| Redisson | 分布式锁 |
| Knife4j | 接口文档 |

## 二、主要功能

### 用户模块
- 用户注册与登录
- 用户身份认证
- 用户信息管理
- 登录状态管理

### 商品模块
- 商品列表展示
- 商品分类浏览
- 商品信息查询
- 商品详情展示

### 购物车模块
- 添加商品到购物车
- 修改商品数量
- 删除购物车商品
- 购物车总价计算

### 订单模块
- 创建订单
- 订单列表查询
- 订单信息管理
- 订单状态管理

### 后端业务支持
- 用户、商品、购物车及订单相关接口
- 数据库持久化
- Redis 缓存与 Token 管理
- 商品库存管理
- 统一异常处理

## 三、项目结构

```text
online-marketplace/
├── backend/                    # Java 后端项目
│   ├── src/                    # 后端源代码
│   ├── pom.xml                 # Maven 配置
│   ├── API.md                  # 后端接口说明
│   ├── README.md               # 后端项目说明
│   ├── run-dev.ps1             # 后端开发启动脚本
│   ├── smoke-test.mjs          # 接口冒烟测试
│   └── concurrency-test.mjs    # 并发测试
│
├── src/                        # Vue 前端项目
│   ├── components/             # 公共组件
│   ├── views/                  # 页面视图
│   ├── router/                 # 路由配置
│   ├── stores/                 # Pinia 状态管理
│   ├── assets/                 # 静态资源
│   ├── App.ts                  # 根组件
│   └── main.ts                 # 前端入口
│
├── public/                     # 公共静态资源
├── scripts/                    # 项目脚本
├── shared/                     # 共享资源
├── package.json                # 前端依赖与脚本配置
├── package-lock.json           # 依赖版本锁定
├── vite.config.mjs             # Vite 配置
└── README.md                   # 项目说明
```

## 四、核心技术实现

### 1. 前后端分离

前端负责页面展示、用户交互和状态管理，通过接口与后端进行数据交互。后端负责业务逻辑处理、身份认证和数据库操作。

### 2. Pinia 状态管理

使用 Pinia 管理用户、购物车和订单等业务状态，并结合持久化插件保存相关状态，减少页面刷新带来的状态丢失。

### 3. JWT 身份认证

使用 JWT 实现用户身份认证，结合拦截器和 Redis 管理 Token，实现接口访问的身份校验。

### 4. Redis 缓存

使用 Redis 进行缓存和 Token 管理，减少部分重复数据访问，提高系统响应效率。

### 5. 分布式锁与并发控制

使用 Redisson 实现分布式锁，结合数据库事务处理业务操作，降低并发场景下的数据不一致风险。

### 6. AOP 与统一异常处理

通过 Spring AOP 处理公共业务逻辑，并使用统一异常处理机制规范接口错误响应。

## 五、项目运行

### 前端运行

环境要求：Node.js、npm。

```bash
# 安装依赖
npm install

# 启动前端开发服务
npm run dev

# 构建项目
npm run build
```

### 后端运行

环境要求：
- JDK
- Maven
- MySQL
- Redis

后端数据库及 Redis 需要提前安装并完成配置。

进入 `backend` 目录，根据项目配置准备数据库连接、Redis 连接等环境参数，然后按照后端启动脚本及后端 README 中的说明启动服务。

```powershell
cd backend
.\run-dev.ps1
```

## 六、接口文档与测试

后端接口说明：

- `backend/API.md`

后端还提供了接口冒烟测试和并发测试脚本：

- `backend/smoke-test.mjs`
- `backend/concurrency-test.mjs`

## 七、项目说明

本项目用于展示前后端分离开发、Java 后端业务实现、数据库操作、缓存管理、身份认证及并发控制等相关技术的综合应用。