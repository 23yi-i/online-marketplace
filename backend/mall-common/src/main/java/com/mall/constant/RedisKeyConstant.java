package com.mall.constant;

/**
 * Redis key 统一管理
 */
public class RedisKeyConstant {

    /**
     * 用户登录令牌：mall:token:{userId} -> token
     */
    public static final String USER_TOKEN = "mall:token:";

    /**
     * 分类列表缓存
     */
    public static final String CATEGORY_LIST = "mall:category:list";

    /**
     * 商品详情缓存：mall:product:{productId}
     */
    public static final String PRODUCT_DETAIL = "mall:product:";

    /**
     * 热销商品缓存
     */
    public static final String PRODUCT_HOT = "mall:product:hot";

    /**
     * 分布式锁：库存扣减
     */
    public static final String LOCK_STOCK = "mall:lock:stock:";

    /**
     * 分布式锁：下单
     */
    public static final String LOCK_ORDER = "mall:lock:order:";
}
