package com.mall.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@ApiModel(description = "订单支付参数")
public class OrdersPaymentDTO implements Serializable {

    @ApiModelProperty("订单号")
    private String orderNo;

}
