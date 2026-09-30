package com.mall.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@ApiModel(description = "订单分页查询参数")
public class OrdersPageQueryDTO implements Serializable {

    @ApiModelProperty("页码，默认1")
    private Integer page;

    @ApiModelProperty("每页记录数，默认10")
    private Integer pageSize;

    @ApiModelProperty("订单状态：1待付款 2待发货 3待收货 4已完成 5已取消")
    private Integer status;

}
