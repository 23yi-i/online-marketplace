package com.mall.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商品
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Product implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    //商品名称
    private String name;

    //分类id
    private Long categoryId;

    //价格
    private BigDecimal price;

    //图片
    private String image;

    //描述
    private String description;

    //库存
    private Integer stock;

    //销量
    private Integer sales;

    //排序
    private Integer sort;

    //状态 1上架 0下架
    private Integer status;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
