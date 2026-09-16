package com.mall.mapper;

import com.mall.annotation.AutoFill;
import com.mall.entity.Orders;
import com.mall.enumeration.OperationType;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface OrdersMapper {

    /**
     * 新增订单，公共字段由 AutoFillAspect 自动填充
     */
    @AutoFill(OperationType.INSERT)
    void insert(Orders orders);

    /**
     * 动态修改订单，公共字段由 AutoFillAspect 自动填充
     */
    @AutoFill(OperationType.UPDATE)
    void update(Orders orders);

    /**
     * 根据id查询订单
     */
    Orders getById(Long id);

    /**
     * 根据订单号和用户id查询订单
     */
    Orders getByOrderNo(@Param("orderNo") String orderNo, @Param("userId") Long userId);

    /**
     * 查询指定用户的订单列表（配合 PageHelper 使用）
     *
     * @param userId 用户id
     * @param status 订单状态，为 null 时查询全部
     */
    List<Orders> pageQuery(@Param("userId") Long userId, @Param("status") Integer status);

    /**
     * 查询超时未支付的订单（状态仍为待付款，且下单时间早于 deadline）
     */
    List<Orders> listTimeoutUnpaid(@Param("deadline") LocalDateTime deadline);

    /**
     * 查询已支付待发货、且支付时间早于 deadline 的订单
     */
    List<Orders> listPaidToShip(@Param("deadline") LocalDateTime deadline);
}
