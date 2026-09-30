package com.mall.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@ApiModel(description = "购物车操作参数")
public class ShoppingCartDTO implements Serializable {

    @ApiModelProperty("商品id")
    private Long productId;

    @ApiModelProperty("数量，不传默认为1")
    private Integer number;

}
