package com.mall.task;

import com.mall.entity.Orders;
import com.mall.properties.OrderProperties;
import com.mall.service.OrderService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * 订单相关定时任务
 *
 * <p>1. 超时未支付自动取消并回滚库存 —— 长期业务规则；
 * <p>2. 已支付订单自动发货 —— 临时方案，用于在管理端尚未实现时打通
 * 「待付款 → 待发货 → 待收货 → 已完成」的完整状态流转。
 * 接入管理端后把 {@code mall.order.auto-ship-enabled} 置为 false 即可关闭，
 * 发货逻辑本身在 {@link OrderService#ship(Long)} 中，管理端接口可直接复用。
 */
@Component
@Slf4j
public class OrderTask {

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderProperties orderProperties;

    /**
     * 扫描间隔默认 30 秒，可通过 mall.order.task-interval-ms 调整
     */
    @Scheduled(fixedDelayString = "${mall.order.task-interval-ms:30000}")
    public void processOrderTask() {
        cancelTimeoutOrders();
        autoShipPaidOrders();
    }

    /**
     * 超时未支付：自动取消并回滚库存
     */
    private void cancelTimeoutOrders() {
        List<Orders> timeoutOrders;
        try {
            timeoutOrders = orderService.listTimeoutUnpaid(orderProperties.getPayTimeoutMinutes());
        } catch (Exception e) {
            log.error("查询超时未支付订单失败", e);
            return;
        }
        if (timeoutOrders.isEmpty()) {
            return;
        }

        log.info("发现 {} 笔超时未支付订单，开始自动取消", timeoutOrders.size());
        for (Orders orders : timeoutOrders) {
            try {
                //逐笔独立事务，单笔失败不影响其他订单
                orderService.cancelSystemOrder(orders);
                log.info("订单 {} 超时未支付，已自动取消并回滚库存", orders.getOrderNo());
            } catch (Exception e) {
                log.error("自动取消订单 {} 失败", orders.getOrderNo(), e);
            }
        }
    }

    /**
     * 已支付自动发货（临时方案）
     */
    private void autoShipPaidOrders() {
        if (!orderProperties.isAutoShipEnabled()) {
            return;
        }

        List<Orders> paidOrders;
        try {
            paidOrders = orderService.listPaidToShip(orderProperties.getAutoShipDelayMinutes());
        } catch (Exception e) {
            log.error("查询待自动发货订单失败", e);
            return;
        }
        if (paidOrders.isEmpty()) {
            return;
        }

        for (Orders orders : paidOrders) {
            try {
                orderService.ship(orders.getId());
                log.info("订单 {} 已自动发货（临时方案，接入管理端后请关闭 mall.order.auto-ship-enabled）",
                        orders.getOrderNo());
            } catch (Exception e) {
                log.error("自动发货失败，订单 {}", orders.getOrderNo(), e);
            }
        }
    }
}
