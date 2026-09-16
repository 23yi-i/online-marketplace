package com.mall.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 订单
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Orders implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    //订单号
    private String orderNo;

    //下单用户id
    private Long userId;

    //订单总金额
    private BigDecimal totalPrice;

    //订单状态 1待付款 2待发货 3待收货 4已完成 5已取消
    private Integer status;

    //支付状态 0未支付 1已支付 2退款
    private Integer payStatus;

    //支付时间
    private LocalDateTime payTime;

    //收货人
    private String receiverName;

    //收货电话
    private String receiverPhone;

    //收货地址
    private String receiverAddress;

    //备注
    private String remark;

    //取消原因
    private String cancelReason;

    //取消时间
    private LocalDateTime cancelTime;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;

    private Long createUser;

    private Long updateUser;
}
