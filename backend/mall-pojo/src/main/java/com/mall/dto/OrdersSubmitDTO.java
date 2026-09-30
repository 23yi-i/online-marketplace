package com.mall.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@ApiModel(description = "提交订单参数")
public class OrdersSubmitDTO implements Serializable {

    @ApiModelProperty("收货人")
    private String receiverName;

    @ApiModelProperty("收货电话")
    private String receiverPhone;

    @ApiModelProperty("收货地址")
    private String receiverAddress;

    @ApiModelProperty("订单备注")
    private String remark;

}
