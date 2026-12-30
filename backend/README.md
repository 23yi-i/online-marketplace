# 在线商城后端（C 端）



## 一、技术栈对照

| 能力 | 在线商城后端 | Smart-ordering-system | 说明 |
|------|-------------|----------------------|------|
| 基础框架 | Spring Boot 2.7.3 | Spring Boot 2.7.3 | 完全一致 |
| 构建 | Maven 多模块 | Maven 多模块 | 同样拆分为 common / pojo / server 三层 |
| 持久层 | MyBatis 2.2.0 + XML | MyBatis 2.2.0 + XML | 注解与 XML 混用，XML 放 `resources/mapper` |
| 连接池 | Druid 1.2.1 | Druid 1.2.1 | 一致 |
| 分页 | PageHelper 1.3.0 | PageHelper 1.3.0 | 一致 |
| 数据库 | MySQL | MySQL | 库名 `online_mall` |
| 缓存 | Redis + Spring Cache | Redis + Spring Cache | 令牌白名单 + 分类列表缓存 |
| 分布式锁 | Redisson 3.17.7 | Redisson 3.17.7 | 下单防重复提交 |
| 鉴权 | JWT (jjwt 0.9.1) + 拦截器 | JWT (jjwt 0.9.1) + 拦截器 | 请求头 `authentication` |
| 接口文档 | Knife4j 3.0.2 (springfox) | Knife4j 3.0.2 (springfox) | `/doc.html` |
| AOP 公共字段填充 | `@AutoFill` + `AutoFillAspect` | `@AutoFill` + `AutoFillAspect` | 订单表 create/update 字段 |
| 定时任务 | `@EnableScheduling` + `@Scheduled`（`OrderTask`） | `@EnableScheduling` + `@Scheduled`（`OrderTask`） | 超时未支付自动取消；已支付自动发货（临时） |
| JSON | 自定义 `JacksonObjectMapper` | 自定义 `JacksonObjectMapper` | 统一日期格式 |
| 其它 | Lombok / FastJSON / commons-lang / Spring AOP | 同左 | 一致 |

**与参考项目的有意差异**

1. 未引入阿里云 OSS、微信支付、POI 导出、WebSocket；C 端订单支付按需求实现为**模拟支付**。
2. `JacksonObjectMapper` 的 `LocalDateTime` 格式为 `yyyy-MM-dd HH:mm:ss`（参考项目为 `yyyy-MM-dd HH:mm`），保留秒级精度。
3. 未引入 `spring-boot-starter-validation`（本地 Maven 仓库无该构件），参数校验在 service 层手工完成。

## 二、模块结构

```
backend/
├── pom.xml                     # 父工程 com.mall:online-mall，统一依赖版本管理
├── API.md                      # C 端接口文档（前后端契约）
├── smoke-test.mjs              # 端到端冒烟测试（Node 原生 fetch）
├── mall-common/                # 通用模块
│   └── com/mall/
│       ├── constant/           # 常量：消息、jwt claims、订单状态、Redis key 等
│       ├── context/            # BaseContext（ThreadLocal 保存当前登录用户 id）
│       ├── enumeration/        # OperationType
│       ├── exception/          # 业务异常体系（继承 BaseException）
│       ├── json/               # JacksonObjectMapper
│       ├── properties/         # JwtProperties
│       ├── result/             # Result / PageResult
│       └── utils/              # JwtUtil
├── mall-pojo/                  # 实体与传输对象
│   └── com/mall/{entity,dto,vo}/
└── mall-server/                # 启动模块与业务实现
    ├── com/mall/
    │   ├── MallApplication.java
    │   ├── annotation/         # @AutoFill
    │   ├── aspect/             # AutoFillAspect
    │   ├── config/             # WebMvc / Redis / Redisson 配置
    │   ├── controller/user/    # C 端控制器
    │   ├── handler/            # GlobalExceptionHandler
    │   ├── interceptor/        # JwtTokenUserInterceptor
    │   ├── mapper/             # MyBatis Mapper 接口
    │   └── service/impl/       # 业务实现
    └── resources/
        ├── application.yml
        ├── application-dev.yml
        ├── mapper/*.xml
        └── sql/init.sql        # 建库建表 + 种子数据
```

## 三、环境准备

| 依赖 | 版本要求 | 本机验证版本 |
|------|---------|-------------|
| JDK | 8+（编译目标 1.8） | 21.0.8 |
| Maven | 3.6+ | 3.9.16 |
| MySQL | 5.7+ | 9.7.0 |
| Redis | 3.0+ | 3.2.100 |

### 1. 初始化数据库

```bash
mysql -u root -p --default-character-set=utf8mb4 < mall-server/src/main/resources/sql/init.sql
```

脚本会创建 `online_mall` 库、6 张表，并写入种子数据：

- 分类：`1 数码产品`、`2 日用百货`
- 商品：无线蓝牙耳机 299 / 智能手表 899 / 纯棉毛巾套装 49 / 保温杯 79
- 用户：`admin` / `123456`（库中存 MD5 摘要）

### 2. 启动 Redis

```bash
redis-server --port 6379
```

若你的 Redis 设置了密码，请通过环境变量 `MALL_REDIS_PASSWORD` 配置（未设置密码留空）。

### 3. 配置环境变量（数据库 / Redis / JWT）

复制示例文件为本地环境文件（`.env.local` 已被 `.gitignore` 忽略，**切勿提交**）：

```bash
cp .env.example .env.local
```

然后按需填写：

| 变量 | 说明 | 默认值 / 是否必填 |
|---|---|---|
| `MALL_DB_HOST` / `MALL_DB_PORT` / `MALL_DB_NAME` | 数据库地址、端口、库名 | `localhost` / `3306` / `online_mall` |
| `MALL_DB_USERNAME` / `MALL_DB_PASSWORD` | 数据库账号和密码 | 必填 |
| `MALL_REDIS_HOST` / `MALL_REDIS_PORT` / `MALL_REDIS_DATABASE` | Redis 地址、端口、库号 | `localhost` / `6379` / `0` |
| `MALL_REDIS_PASSWORD` | Redis 密码 | 未设置密码时留空 |
| `MALL_JWT_USER_SECRET` | JWT 签名密钥，请使用足够长的随机字符串（如 `openssl rand -base64 48`） | 必填 |

`application-dev.yml` 与 `application.yml` 只引用上述环境变量，仓库中不再保存任何真实凭据；缺少必填变量时应用会启动失败。

建议为商城单独创建最小权限的数据库账号（不要使用 `root`）：

```sql
CREATE USER 'mall_app'@'localhost' IDENTIFIED BY '换成强密码';
GRANT SELECT, INSERT, UPDATE, DELETE ON online_mall.* TO 'mall_app'@'localhost';
```

> 如果 `MALL_DB_HOST` 使用 `127.0.0.1`，请把 `'mall_app'@'localhost'` 换成 `'mall_app'@'127.0.0.1'`。
> 上面「初始化数据库」中的 `mysql -uroot -p < init.sql` 需要能建库建表的账号；应用运行账号只需增删改查权限。

## 四、启动

### 方式一：PowerShell 一键启动（推荐）

```powershell
cd backend
./run-dev.ps1
```

脚本会读取同目录 `.env.local` 中的环境变量，执行 `mvn -pl mall-server -am -DskipTests package` 构建，然后用 `java -jar` 启动后端。

### 方式二：手动设置环境变量后启动

确保已按第 3 步设置好 `MALL_*` 环境变量（或已加载 `.env.local`），再执行：

```bash
cd backend
mvn clean package -DskipTests
java -jar mall-server/target/mall-server-1.0-SNAPSHOT.jar
```

或开发期以 Maven 方式运行（需先把依赖模块安装到本地仓库）：

```bash
mvn -pl mall-server -am -DskipTests install
mvn -f mall-server/pom.xml spring-boot:run
```

启动成功后：

- 服务地址：<http://localhost:8081>
- 接口文档：<http://localhost:8081/doc.html>

> **端口说明**：商城后端固定 **8081**。苍穹外卖 `Smart-ordering-system` 默认占用 8080，且其 C 端接口同样位于 `/user/**`，与本项目有 10 个路径完全重名（`/user/user/login`、`/user/category/list`、`/user/shoppingCart/add|sub|list|clean`、`/user/order/submit|payment|cancel/{id}|repetition/{id}`）。两个后端**不可同时监听同一端口**，否则后启动者会因端口占用启动失败；即使错开端口，前端代理指向错误的一方也会**静默返回错误实现的数据**（不报错，但商品页会显示成菜品分类这类脏数据）。

> 若 Maven 处于离线环境，可加 `-o` 参数使用本地仓库构建：`mvn -o clean package -DskipTests`。

## 五、冒烟测试

服务启动后，运行端到端测试脚本（覆盖 92 项断言：鉴权、分类、商品、购物车、下单、库存扣减回滚、订单流转、越权保护、令牌失效等）：

```bash
cd backend
node smoke-test.mjs
```

脚本会注册一个临时账号，不会修改 `admin` 的密码；但会产生订单与库存变动数据。如需恢复初始数据，重新执行一遍 `init.sql` 即可。

## 六、核心设计说明

### 鉴权

1. 登录成功后签发 JWT，并把令牌写入 Redis：`mall:token:{userId}`，TTL 与令牌一致。
2. `JwtTokenUserInterceptor` 拦截 `/user/**`，除登录、注册、分类、商品接口外全部校验：
   - JWT 签名与有效期；
   - Redis 中是否存在且与请求令牌一致。
3. 因此**退出登录、修改密码后旧令牌立即失效**，且同一账号仅保留最后一次登录的令牌。
4. 校验失败返回 HTTP `401` + `{"code":0,"msg":"用户未登录"}`。

### 下单流程

`OrderServiceImpl#submit` 在一个事务内完成：

1. 用 Redisson 分布式锁 `mall:lock:order:{userId}` 防止同一用户并发重复下单；
2. 读取购物车并计算总金额；
3. 写入订单主表（`create_time`/`create_user`/`update_time`/`update_user` 由 `AutoFillAspect` 自动填充）；
4. 逐项执行 `deductStock`，SQL 为 `update ... set stock = stock - n where id = ? and status = 1 and stock >= n`，返回 0 行即抛出 `商品库存不足`，事务整体回滚；
5. 写入订单明细（商品名称、图片、价格、分类均为下单时快照）；
6. 清空购物车。

取消订单时按明细回滚库存与销量，已支付订单同时标记 `pay_status = 2`（退款）。

### 定时任务

`OrderTask`（`com.mall.task`）由 `@EnableScheduling` 驱动，默认每 30 秒扫描一次
（`mall.order.task-interval-ms`），做两件事：

| 任务 | 性质 | 配置 |
|------|------|------|
| **超时未支付自动取消**：下单超过 15 分钟仍未支付的订单，自动置为已取消并回滚库存与销量 | 长期业务规则 | `mall.order.pay-timeout-minutes` |
| **已支付自动发货**：已支付订单在 N 分钟后自动从「待发货」变为「待收货」 | ⏳ **临时方案** | `mall.order.auto-ship-enabled` / `auto-ship-delay-minutes` |

> **为什么需要"自动发货"这个临时方案？**
> 「发货」本质上是管理端的动作，而本项目目前只实现了 C 端，没有任何人能执行发货，
> 订单会永远停在「待发货」，导致「确认收货」永远无法触发，状态机断链。
> 因此用定时任务模拟发货，把 `待付款 → 待发货 → 待收货 → 已完成` 打通。
>
> **接入管理端后怎么改？** 两步，且不需要改定时任务本身：
> 1. 把 `mall.order.auto-ship-enabled` 置为 `false`；
> 2. 管理端接口直接调用 `OrderService#ship(Long)`——发货逻辑就在这个方法里，
>    定时任务只是它的调用方之一。

### 缓存

`CategoryServiceImpl#list` 使用 `@Cacheable(cacheNames = "category", key = "'list'")`，缓存落在 Redis。第二次请求不会再查询数据库。

### 订单状态

| status | 含义 | 由谁驱动 |
|--------|------|---------|
| 1 | 待付款 | 下单后 |
| 2 | 待发货 | 用户支付后 |
| 3 | 待收货 | **当前由定时任务自动发货**（临时方案，见上文） |
| 4 | 已完成 | 用户「确认收货」 |
| 5 | 已取消 | 用户主动取消，或超时未支付被定时任务自动取消 |

完整流转：`待付款 →(支付)→ 待发货 →(自动发货)→ 待收货 →(确认收货)→ 已完成`

## 七、接口一览

| 模块 | 方法 | 路径 | 是否需登录 |
|------|------|------|-----------|
| 用户 | POST | `/user/user/login` | 否 |
| 用户 | POST | `/user/user/register` | 否 |
| 用户 | GET | `/user/user/profile` | 是 |
| 用户 | PUT | `/user/user/profile` | 是 |
| 用户 | PUT | `/user/user/password` | 是 |
| 用户 | POST | `/user/user/logout` | 是 |
| 分类 | GET | `/user/category/list` | 否 |
| 商品 | GET | `/user/product/list` | 否 |
| 商品 | GET | `/user/product/{id}` | 否 |
| 商品 | GET | `/user/product/hot` | 否 |
| 购物车 | POST | `/user/shoppingCart/add` | 是 |
| 购物车 | POST | `/user/shoppingCart/sub` | 是 |
| 购物车 | DELETE | `/user/shoppingCart/{productId}` | 是 |
| 购物车 | GET | `/user/shoppingCart/list` | 是 |
| 购物车 | DELETE | `/user/shoppingCart/clean` | 是 |
| 订单 | POST | `/user/order/submit` | 是 |
| 订单 | POST | `/user/order/payment` | 是 |
| 订单 | GET | `/user/order/history` | 是 |
| 订单 | GET | `/user/order/{id}` | 是 |
| 订单 | PUT | `/user/order/cancel/{id}` | 是 |
| 订单 | PUT | `/user/order/confirm/{id}` | 是 |
| 订单 | POST | `/user/order/repetition/{id}` | 是 |

字段级说明见 [API.md](./API.md)。
