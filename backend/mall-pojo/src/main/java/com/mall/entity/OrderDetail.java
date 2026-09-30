package com.mall.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 订单明细
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderDetail implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    //订单id
    private Long orderId;

    //商品id
    private Long productId;

    //商品名称（下单时快照）
    private String name;

    //图片（下单时快照）
    private String image;

    //单价（下单时快照）
    private BigDecimal price;

    //数量
    private Integer number;

    //金额
    private BigDecimal amount;

    //分类id（下单时快照）
    private Long categoryId;
}
