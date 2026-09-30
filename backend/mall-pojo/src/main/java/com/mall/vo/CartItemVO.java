package com.mall.vo;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ApiModel(description = "购物车条目")
public class CartItemVO implements Serializable {

    @ApiModelProperty("购物车行id")
    private Long id;

    @ApiModelProperty("商品id")
    private Long productId;

    @ApiModelProperty("商品名称")
    private String name;

    @ApiModelProperty("图片")
    private String image;

    @ApiModelProperty("单价")
    private BigDecimal price;

    @ApiModelProperty("数量")
    private Integer number;

    @ApiModelProperty("金额 = 单价 * 数量")
    private BigDecimal amount;

    @ApiModelProperty("分类id")
    private Long categoryId;

}
