package com.mall.controller.user;

import com.mall.dto.OrdersPageQueryDTO;
import com.mall.dto.OrdersPaymentDTO;
import com.mall.dto.OrdersSubmitDTO;
import com.mall.result.PageResult;
import com.mall.result.Result;
import com.mall.service.OrderService;
import com.mall.vo.OrderPaymentVO;
import com.mall.vo.OrderSubmitVO;
import com.mall.vo.OrderVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/user/order")
@Slf4j
@Api(tags = "C端订单相关接口")
public class OrderController {

    @Autowired
    private OrderService orderService;

    /**
     * 提交订单
     */
    @PostMapping("/submit")
    @ApiOperation("提交订单")
    public Result<OrderSubmitVO> submit(@RequestBody(required = false) OrdersSubmitDTO ordersSubmitDTO) {
        log.info("提交订单：{}", ordersSubmitDTO);
        if (ordersSubmitDTO == null) {
            ordersSubmitDTO = new OrdersSubmitDTO();
        }
        return Result.success(orderService.submit(ordersSubmitDTO));
    }

    /**
     * 订单支付
     */
    @PostMapping("/payment")
    @ApiOperation("订单支付")
    public Result<OrderPaymentVO> payment(@RequestBody OrdersPaymentDTO ordersPaymentDTO) {
        log.info("订单支付：{}", ordersPaymentDTO);
        return Result.success(orderService.payment(ordersPaymentDTO));
    }

    /**
     * 历史订单分页查询
     */
    @GetMapping("/history")
    @ApiOperation("历史订单查询")
    public Result<PageResult> history(OrdersPageQueryDTO ordersPageQueryDTO) {
        log.info("历史订单查询：{}", ordersPageQueryDTO);
        return Result.success(orderService.pageQuery(ordersPageQueryDTO));
    }

    /**
     * 订单详情
     */
    @GetMapping("/{id}")
    @ApiOperation("查询订单详情")
    public Result<OrderVO> getById(@PathVariable Long id) {
        log.info("查询订单详情，id：{}", id);
        return Result.success(orderService.getById(id));
    }

    /**
     * 取消订单
     */
    @PutMapping("/cancel/{id}")
    @ApiOperation("取消订单")
    public Result cancel(@PathVariable Long id) {
        log.info("取消订单，id：{}", id);
        orderService.cancel(id);
        return Result.success();
    }

    /**
     * 确认收货
     */
    @PutMapping("/confirm/{id}")
    @ApiOperation("确认收货")
    public Result confirm(@PathVariable Long id) {
        log.info("确认收货，id：{}", id);
        orderService.confirm(id);
        return Result.success();
    }

    /**
     * 再来一单
     */
    @PostMapping("/repetition/{id}")
    @ApiOperation("再来一单")
    public Result repetition(@PathVariable Long id) {
        log.info("再来一单，id：{}", id);
        orderService.repetition(id);
        return Result.success();
    }
}
