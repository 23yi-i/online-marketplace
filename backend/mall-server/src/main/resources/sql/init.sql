-- =============================================================
-- 在线商城（C 端）数据库初始化脚本
-- 数据库：online_mall    字符集：utf8mb4
-- =============================================================

CREATE DATABASE IF NOT EXISTS `online_mall` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE `online_mall`;

-- -------------------------------------------------------------
-- 用户表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`
(
    `id`          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
    `account`     VARCHAR(64)  NOT NULL COMMENT '账号',
    `password`    VARCHAR(64)  NOT NULL COMMENT '密码（MD5摘要）',
    `name`        VARCHAR(64) DEFAULT NULL COMMENT '昵称',
    `avatar`      VARCHAR(500) DEFAULT NULL COMMENT '头像',
    `phone`       VARCHAR(20)  DEFAULT NULL COMMENT '手机号',
    `status`      INT          NOT NULL DEFAULT 1 COMMENT '状态 1启用 0禁用',
    `create_time` DATETIME     DEFAULT NULL COMMENT '注册时间',
    `update_time` DATETIME     DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `idx_account` (`account`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4 COMMENT ='用户表';

-- -------------------------------------------------------------
-- 商品分类表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `category`;
CREATE TABLE `category`
(
    `id`          BIGINT      NOT NULL AUTO_INCREMENT COMMENT '主键',
    `name`        VARCHAR(64) NOT NULL COMMENT '分类名称',
    `sort`        INT         NOT NULL DEFAULT 0 COMMENT '排序',
    `status`      INT         NOT NULL DEFAULT 1 COMMENT '状态 1启用 0禁用',
    `create_time` DATETIME DEFAULT NULL COMMENT '创建时间',
    `update_time` DATETIME DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `idx_category_name` (`name`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4 COMMENT ='商品分类表';

-- -------------------------------------------------------------
-- 商品表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `product`;
CREATE TABLE `product`
(
    `id`          BIGINT         NOT NULL AUTO_INCREMENT COMMENT '主键',
    `name`        VARCHAR(128)   NOT NULL COMMENT '商品名称',
    `category_id` BIGINT         NOT NULL COMMENT '分类id',
    `price`       DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '价格',
    `image`       VARCHAR(500)   DEFAULT NULL COMMENT '图片',
    `description` VARCHAR(500)   DEFAULT NULL COMMENT '描述',
    `stock`       INT            NOT NULL DEFAULT 0 COMMENT '库存',
    `sales`       INT            NOT NULL DEFAULT 0 COMMENT '销量',
    `sort`        INT            NOT NULL DEFAULT 0 COMMENT '排序',
    `status`      INT            NOT NULL DEFAULT 1 COMMENT '状态 1上架 0下架',
    `create_time` DATETIME       DEFAULT NULL COMMENT '创建时间',
    `update_time` DATETIME       DEFAULT NULL COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_product_category_id` (`category_id`),
    KEY `idx_product_status` (`status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4 COMMENT ='商品表';

-- -------------------------------------------------------------
-- 购物车表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `shopping_cart`;
CREATE TABLE `shopping_cart`
(
    `id`          BIGINT         NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`     BIGINT         NOT NULL COMMENT '用户id',
    `product_id`  BIGINT         NOT NULL COMMENT '商品id',
    `name`        VARCHAR(128)   DEFAULT NULL COMMENT '商品名称（加购时快照）',
    `image`       VARCHAR(500)   DEFAULT NULL COMMENT '图片（加购时快照）',
    `price`       DECIMAL(10, 2) DEFAULT NULL COMMENT '单价（加购时快照）',
    `number`      INT            NOT NULL DEFAULT 1 COMMENT '数量',
    `amount`      DECIMAL(10, 2) DEFAULT NULL COMMENT '金额 = 单价 * 数量',
    `create_time` DATETIME       DEFAULT NULL COMMENT '加入时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `idx_cart_user_product` (`user_id`, `product_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4 COMMENT ='购物车表';

-- -------------------------------------------------------------
-- 订单表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders`
(
    `id`               BIGINT         NOT NULL AUTO_INCREMENT COMMENT '主键',
    `order_no`         VARCHAR(64)    NOT NULL COMMENT '订单号',
    `user_id`          BIGINT         NOT NULL COMMENT '下单用户id',
    `total_price`      DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
    `status`           INT            NOT NULL DEFAULT 1 COMMENT '订单状态 1待付款 2待发货 3待收货 4已完成 5已取消',
    `pay_status`       INT            NOT NULL DEFAULT 0 COMMENT '支付状态 0未支付 1已支付 2退款',
    `pay_time`         DATETIME       DEFAULT NULL COMMENT '支付时间',
    `receiver_name`    VARCHAR(64)    DEFAULT NULL COMMENT '收货人',
    `receiver_phone`   VARCHAR(20)    DEFAULT NULL COMMENT '收货电话',
    `receiver_address` VARCHAR(255)   DEFAULT NULL COMMENT '收货地址',
    `remark`           VARCHAR(255)   DEFAULT NULL COMMENT '订单备注',
    `cancel_reason`    VARCHAR(255)   DEFAULT NULL COMMENT '取消原因',
    `cancel_time`      DATETIME       DEFAULT NULL COMMENT '取消时间',
    `create_time`      DATETIME       DEFAULT NULL COMMENT '下单时间',
    `update_time`      DATETIME       DEFAULT NULL COMMENT '更新时间',
    `create_user`      BIGINT         DEFAULT NULL COMMENT '创建人',
    `update_user`      BIGINT         DEFAULT NULL COMMENT '更新人',
    PRIMARY KEY (`id`),
    UNIQUE KEY `idx_order_no` (`order_no`),
    KEY `idx_orders_user_id` (`user_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4 COMMENT ='订单表';

-- -------------------------------------------------------------
-- 订单明细表
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `order_detail`;
CREATE TABLE `order_detail`
(
    `id`          BIGINT         NOT NULL AUTO_INCREMENT COMMENT '主键',
    `order_id`    BIGINT         NOT NULL COMMENT '订单id',
    `product_id`  BIGINT         NOT NULL COMMENT '商品id',
    `name`        VARCHAR(128)   DEFAULT NULL COMMENT '商品名称（下单时快照）',
    `image`       VARCHAR(500)   DEFAULT NULL COMMENT '图片（下单时快照）',
    `price`       DECIMAL(10, 2) DEFAULT NULL COMMENT '单价（下单时快照）',
    `number`      INT            DEFAULT NULL COMMENT '数量',
    `amount`      DECIMAL(10, 2) DEFAULT NULL COMMENT '金额',
    `category_id` BIGINT         DEFAULT NULL COMMENT '分类id（下单时快照）',
    PRIMARY KEY (`id`),
    KEY `idx_detail_order_id` (`order_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4 COMMENT ='订单明细表';

-- =============================================================
-- 种子数据
-- =============================================================

-- 分类：1 数码产品 / 2 日用百货
INSERT INTO `category` (`id`, `name`, `sort`, `status`, `create_time`, `update_time`)
VALUES (1, '数码产品', 1, 1, NOW(), NOW()),
       (2, '日用百货', 2, 1, NOW(), NOW());

-- 商品：与前端 mock 保持一致
INSERT INTO `product` (`id`, `name`, `category_id`, `price`, `image`, `description`, `stock`, `sales`, `sort`, `status`,
                       `create_time`, `update_time`)
VALUES (1, '无线蓝牙耳机', 1, 299.00,
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop',
        '主动降噪，30 小时长续航，入耳式舒适佩戴', 100, 0, 1, 1, NOW(), NOW()),
       (2, '智能手表', 1, 899.00,
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
        '全天候心率血氧监测，支持 100+ 运动模式', 50, 0, 2, 1, NOW(), NOW()),
       (3, '纯棉毛巾套装', 2, 49.00,
        'https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?w=400&h=400&fit=crop',
        '新疆长绒棉，柔软吸水，三条装', 200, 0, 3, 1, NOW(), NOW()),
       (4, '保温杯', 2, 79.00,
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop',
        '316 不锈钢内胆，12 小时长效保温', 150, 0, 4, 1, NOW(), NOW());

-- 用户：admin / 123456（密码为 MD5 摘要）
INSERT INTO `user` (`id`, `account`, `password`, `name`, `avatar`, `status`, `create_time`, `update_time`)
VALUES (1, 'admin', 'e10adc3949ba59abbe56e057f20f883e', '管理员',
        'https://api.dicebear.com/7.x/avataaars/svg?seed=admin&backgroundColor=b6e3f4', 1,
        '2024-01-01 00:00:00', NOW());
