package com.mall.mapper;

import com.mall.entity.OrderDetail;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface OrderDetailMapper {

    /**
     * 批量插入订单明细
     */
    void insertBatch(@Param("orderDetails") List<OrderDetail> orderDetails);

    /**
     * 根据订单id查询明细
     */
    List<OrderDetail> getByOrderId(Long orderId);

    /**
     * 根据多个订单id批量查询明细
     */
    List<OrderDetail> getByOrderIds(@Param("orderIds") List<Long> orderIds);
}
