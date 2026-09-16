package com.mall.properties;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 订单相关业务参数
 */
@Component
@ConfigurationProperties(prefix = "mall.order")
@Data
public class OrderProperties {

    /**
     * 待付款超时时间（分钟）。
     * 超过该时间仍未支付的订单，由定时任务自动取消并回滚库存。
     */
    private int payTimeoutMinutes = 15;

    /**
     * 【临时方案】已支付订单是否自动发货。
     * 接入管理端后请置为 false，改由管理员手动发货。
     */
    private boolean autoShipEnabled = true;

    /**
     * 已支付后多少分钟自动发货（仅当 autoShipEnabled 为 true 时生效）
     */
    private int autoShipDelayMinutes = 1;

}
