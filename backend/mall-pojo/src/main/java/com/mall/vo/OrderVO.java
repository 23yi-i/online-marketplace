package com.mall.vo;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ApiModel(description = "订单信息")
public class OrderVO implements Serializable {

    @ApiModelProperty("订单id")
    private Long id;

    @ApiModelProperty("订单号")
    private String orderNo;

    @ApiModelProperty("订单状态")
    private Integer status;

    @ApiModelProperty("订单状态描述")
    private String statusText;

    @ApiModelProperty("订单总金额")
    private BigDecimal totalPrice;

    @ApiModelProperty("支付状态 0未支付 1已支付")
    private Integer payStatus;

    @ApiModelProperty("支付时间")
    private String payTime;

    @ApiModelProperty("下单时间")
    private String createTime;

    @ApiModelProperty("收货人")
    private String receiverName;

    @ApiModelProperty("收货电话")
    private String receiverPhone;

    @ApiModelProperty("收货地址")
    private String receiverAddress;

    @ApiModelProperty("备注")
    private String remark;

    @ApiModelProperty("商品总件数")
    private Integer itemCount;

    @ApiModelProperty("订单明细")
    private List<OrderDetailVO> items;

}
