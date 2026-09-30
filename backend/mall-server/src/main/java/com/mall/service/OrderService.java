package com.mall.service;

import com.mall.dto.OrdersPageQueryDTO;
import com.mall.dto.OrdersPaymentDTO;
import com.mall.dto.OrdersSubmitDTO;
import com.mall.entity.Orders;
import com.mall.result.PageResult;
import com.mall.vo.OrderPaymentVO;
import com.mall.vo.OrderSubmitVO;
import com.mall.vo.OrderVO;

import java.util.List;

public interface OrderService {

    /**
     * 提交订单
     */
    OrderSubmitVO submit(OrdersSubmitDTO ordersSubmitDTO);

    /**
     * 订单支付（模拟支付）
     */
    OrderPaymentVO payment(OrdersPaymentDTO ordersPaymentDTO);

    /**
     * 历史订单分页查询
     */
    PageResult pageQuery(OrdersPageQueryDTO ordersPageQueryDTO);

    /**
     * 查询订单详情
     */
    OrderVO getById(Long id);

    /**
     * 取消订单
     */
    void cancel(Long id);

    /**
     * 确认收货
     */
    void confirm(Long id);

    /**
     * 再来一单：把订单中的商品重新加入购物车
     */
    void repetition(Long id);

    /**
     * 发货：待发货 → 待收货。
     * 目前由定时任务调用；后续接入管理端时由管理端接口调用同一个方法。
     */
    void ship(Long orderId);

    /**
     * 查询超时未支付的订单（下单时间早于 now - timeoutMinutes，且状态仍为待付款）
     */
    List<Orders> listTimeoutUnpaid(int timeoutMinutes);

    /**
     * 系统自动取消订单（超时未支付），并回滚库存
     */
    void cancelSystemOrder(Orders orders);

    /**
     * 查询已支付、且支付时间早于 now - delayMinutes 的待发货订单
     */
    List<Orders> listPaidToShip(int delayMinutes);
}
