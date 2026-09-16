package com.mall.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 购物车
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShoppingCart implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    //用户id
    private Long userId;

    //商品id
    private Long productId;

    //商品名称
    private String name;

    //图片
    private String image;

    //单价
    private BigDecimal price;

    //数量
    private Integer number;

    //金额
    private BigDecimal amount;

    private LocalDateTime createTime;
}
