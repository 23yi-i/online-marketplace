package com.mall.constant;

/**
 * 订单状态常量
 */
public class OrderStatusConstant {

    /** 待付款 */
    public static final Integer PENDING_PAYMENT = 1;

    /** 待发货 */
    public static final Integer TO_BE_SHIPPED = 2;

    /** 待收货 */
    public static final Integer TO_BE_RECEIVED = 3;

    /** 已完成 */
    public static final Integer COMPLETED = 4;

    /** 已取消 */
    public static final Integer CANCELLED = 5;

    /**
     * 根据订单状态返回中文描述
     */
    public static String toStatusText(Integer status) {
        if (status == null) {
            return "";
        }
        switch (status) {
            case 1:
                return "待付款";
            case 2:
                return "待发货";
            case 3:
                return "待收货";
            case 4:
                return "已完成";
            case 5:
                return "已取消";
            default:
                return "未知状态";
        }
    }
}
