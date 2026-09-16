package com.mall.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.mall.constant.MessageConstant;
import com.mall.constant.OrderStatusConstant;
import com.mall.constant.PayStatusConstant;
import com.mall.constant.RedisKeyConstant;
import com.mall.constant.StatusConstant;
import com.mall.context.BaseContext;
import com.mall.dto.OrdersPageQueryDTO;
import com.mall.dto.OrdersPaymentDTO;
import com.mall.dto.OrdersSubmitDTO;
import com.mall.entity.OrderDetail;
import com.mall.entity.Orders;
import com.mall.entity.Product;
import com.mall.entity.ShoppingCart;
import com.mall.exception.OrderBusinessException;
import com.mall.exception.ProductBusinessException;
import com.mall.exception.ShoppingCartBusinessException;
import com.mall.mapper.OrderDetailMapper;
import com.mall.mapper.OrdersMapper;
import com.mall.mapper.ProductMapper;
import com.mall.mapper.ShoppingCartMapper;
import com.mall.result.PageResult;
import com.mall.service.OrderService;
import com.mall.vo.OrderDetailVO;
import com.mall.vo.OrderPaymentVO;
import com.mall.vo.OrderSubmitVO;
import com.mall.vo.OrderVO;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang.StringUtils;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
@Slf4j
public class OrderServiceImpl implements OrderService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter ORDER_NO_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_PAGE_SIZE = 10;

    @Autowired
    private OrdersMapper ordersMapper;

    @Autowired
    private OrderDetailMapper orderDetailMapper;

    @Autowired
    private ShoppingCartMapper shoppingCartMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private RedissonClient redissonClient;

    /**
     * 提交订单：读取购物车 -> 校验并扣减库存 -> 落订单与明细 -> 清空购物车
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderSubmitVO submit(OrdersSubmitDTO ordersSubmitDTO) {
        Long userId = BaseContext.getCurrentId();

        //1、使用 Redisson 分布式锁防止同一用户并发重复下单
        RLock lock = redissonClient.getLock(RedisKeyConstant.LOCK_ORDER + userId);
        boolean locked = false;
        try {
            locked = lock.tryLock(3, 30, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        if (!locked) {
            throw new OrderBusinessException("操作过于频繁，请稍后再试");
        }

        try {
            //2、读取当前用户购物车
            List<ShoppingCart> cartList = shoppingCartMapper.list(ShoppingCart.builder().userId(userId).build());
            if (cartList == null || cartList.isEmpty()) {
                throw new ShoppingCartBusinessException(MessageConstant.SHOPPING_CART_IS_NULL);
            }

            //3、计算订单总金额
            BigDecimal totalPrice = BigDecimal.ZERO;
            for (ShoppingCart cart : cartList) {
                totalPrice = totalPrice.add(cart.getAmount());
            }

            //4、写入订单主表（公共字段由 AutoFillAspect 自动填充）
            Orders orders = Orders.builder()
                    .orderNo(generateOrderNo())
                    .userId(userId)
                    .totalPrice(totalPrice)
                    .status(OrderStatusConstant.PENDING_PAYMENT)
                    .payStatus(PayStatusConstant.UN_PAID)
                    .receiverName(ordersSubmitDTO.getReceiverName())
                    .receiverPhone(ordersSubmitDTO.getReceiverPhone())
                    .receiverAddress(ordersSubmitDTO.getReceiverAddress())
                    .remark(ordersSubmitDTO.getRemark())
                    .build();
            ordersMapper.insert(orders);

            //5、逐个扣减库存并写入订单明细，库存不足直接抛异常回滚整个事务
            List<OrderDetail> orderDetails = new ArrayList<>();
            for (ShoppingCart cart : cartList) {
                Product product = productMapper.getById(cart.getProductId());
                if (product == null || !StatusConstant.ENABLE.equals(product.getStatus())) {
                    throw new ProductBusinessException(MessageConstant.PRODUCT_OFF_SALE);
                }
                int rows = productMapper.deductStock(product.getId(), cart.getNumber());
                if (rows == 0) {
                    throw new ProductBusinessException(MessageConstant.PRODUCT_STOCK_INSUFFICIENT);
                }
                orderDetails.add(OrderDetail.builder()
                        .orderId(orders.getId())
                        .productId(product.getId())
                        .name(cart.getName())
                        .image(cart.getImage())
                        .price(cart.getPrice())
                        .number(cart.getNumber())
                        .amount(cart.getAmount())
                        .categoryId(product.getCategoryId())
                        .build());
            }
            orderDetailMapper.insertBatch(orderDetails);

            //6、清空购物车
            shoppingCartMapper.deleteByUserId(userId);

            return OrderSubmitVO.builder()
                    .id(orders.getId())
                    .orderNo(orders.getOrderNo())
                    .totalPrice(orders.getTotalPrice())
                    .createTime(formatDateTime(orders.getCreateTime()))
                    .status(orders.getStatus())
                    .statusText(OrderStatusConstant.toStatusText(orders.getStatus()))
                    .build();
        } finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    /**
     * 订单支付（模拟支付，直接置为已支付/待发货）
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderPaymentVO payment(OrdersPaymentDTO ordersPaymentDTO) {
        Long userId = BaseContext.getCurrentId();
        if (StringUtils.isBlank(ordersPaymentDTO.getOrderNo())) {
            throw new OrderBusinessException(MessageConstant.ORDER_NOT_FOUND);
        }

        Orders orders = ordersMapper.getByOrderNo(ordersPaymentDTO.getOrderNo(), userId);
        if (orders == null) {
            throw new OrderBusinessException(MessageConstant.ORDER_NOT_FOUND);
        }
        if (PayStatusConstant.PAID.equals(orders.getPayStatus())) {
            throw new OrderBusinessException(MessageConstant.ORDER_ALREADY_PAID);
        }
        if (!OrderStatusConstant.PENDING_PAYMENT.equals(orders.getStatus())) {
            throw new OrderBusinessException(MessageConstant.ORDER_STATUS_ERROR);
        }

        LocalDateTime payTime = LocalDateTime.now();
        ordersMapper.update(Orders.builder()
                .id(orders.getId())
                .status(OrderStatusConstant.TO_BE_SHIPPED)
                .payStatus(PayStatusConstant.PAID)
                .payTime(payTime)
                .build());

        return OrderPaymentVO.builder()
                .orderNo(orders.getOrderNo())
                .payStatus(PayStatusConstant.PAID)
                .payTime(formatDateTime(payTime))
                .status(OrderStatusConstant.TO_BE_SHIPPED)
                .statusText(OrderStatusConstant.toStatusText(OrderStatusConstant.TO_BE_SHIPPED))
                .build();
    }

    /**
     * 历史订单分页查询
     */
    @Override
    public PageResult pageQuery(OrdersPageQueryDTO ordersPageQueryDTO) {
        int page = ordersPageQueryDTO.getPage() == null || ordersPageQueryDTO.getPage() < 1
                ? DEFAULT_PAGE : ordersPageQueryDTO.getPage();
        int pageSize = ordersPageQueryDTO.getPageSize() == null || ordersPageQueryDTO.getPageSize() < 1
                ? DEFAULT_PAGE_SIZE : ordersPageQueryDTO.getPageSize();

        PageHelper.startPage(page, pageSize);
        List<Orders> ordersList = ordersMapper.pageQuery(BaseContext.getCurrentId(), ordersPageQueryDTO.getStatus());
        Page<Orders> ordersPage = (Page<Orders>) ordersList;

        return new PageResult(ordersPage.getTotal(), buildOrderVOs(ordersList));
    }

    /**
     * 查询订单详情
     */
    @Override
    public OrderVO getById(Long id) {
        Orders orders = getOwnedOrder(id);
        return toOrderVO(orders, orderDetailMapper.getByOrderId(orders.getId()));
    }

    /**
     * 取消订单，并回滚库存
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancel(Long id) {
        Orders orders = getOwnedOrder(id);
        if (!OrderStatusConstant.PENDING_PAYMENT.equals(orders.getStatus())
                && !OrderStatusConstant.TO_BE_SHIPPED.equals(orders.getStatus())) {
            throw new OrderBusinessException(MessageConstant.ORDER_STATUS_ERROR);
        }
        doCancel(orders, "用户取消");
    }

    /**
     * 发货：待发货 → 待收货
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void ship(Long orderId) {
        Orders orders = ordersMapper.getById(orderId);
        if (orders == null) {
            throw new OrderBusinessException(MessageConstant.ORDER_NOT_FOUND);
        }
        if (!OrderStatusConstant.TO_BE_SHIPPED.equals(orders.getStatus())) {
            throw new OrderBusinessException(MessageConstant.ORDER_STATUS_ERROR);
        }
        ordersMapper.update(Orders.builder()
                .id(orderId)
                .status(OrderStatusConstant.TO_BE_RECEIVED)
                .build());
    }

    /**
     * 查询超时未支付的订单
     */
    @Override
    public List<Orders> listTimeoutUnpaid(int timeoutMinutes) {
        LocalDateTime deadline = LocalDateTime.now().minusMinutes(Math.max(timeoutMinutes, 0));
        return ordersMapper.listTimeoutUnpaid(deadline);
    }

    /**
     * 系统自动取消订单（超时未支付）
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancelSystemOrder(Orders orders) {
        if (orders == null || orders.getId() == null) {
            return;
        }
        //重新读取并确认状态，避免与用户手动支付/取消产生竞态
        Orders current = ordersMapper.getById(orders.getId());
        if (current == null || !OrderStatusConstant.PENDING_PAYMENT.equals(current.getStatus())) {
            return;
        }
        doCancel(current, "超时未支付，系统自动取消");
    }

    /**
     * 查询已支付待自动发货的订单
     */
    @Override
    public List<Orders> listPaidToShip(int delayMinutes) {
        LocalDateTime deadline = LocalDateTime.now().minusMinutes(Math.max(delayMinutes, 0));
        return ordersMapper.listPaidToShip(deadline);
    }

    /**
     * 取消订单的公共逻辑：回滚库存 + 更新状态。用户取消与系统超时取消共用。
     */
    private void doCancel(Orders orders, String reason) {
        //回滚库存
        List<OrderDetail> orderDetails = orderDetailMapper.getByOrderId(orders.getId());
        for (OrderDetail orderDetail : orderDetails) {
            productMapper.restoreStock(orderDetail.getProductId(), orderDetail.getNumber());
        }

        Orders update = Orders.builder()
                .id(orders.getId())
                .status(OrderStatusConstant.CANCELLED)
                .cancelReason(reason)
                .cancelTime(LocalDateTime.now())
                .build();
        //已支付的订单取消后标记为退款
        if (PayStatusConstant.PAID.equals(orders.getPayStatus())) {
            update.setPayStatus(PayStatusConstant.REFUND);
        }
        ordersMapper.update(update);
    }

    /**
     * 确认收货
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void confirm(Long id) {
        Orders orders = getOwnedOrder(id);
        if (!OrderStatusConstant.TO_BE_RECEIVED.equals(orders.getStatus())) {
            throw new OrderBusinessException(MessageConstant.ORDER_STATUS_ERROR);
        }
        ordersMapper.update(Orders.builder()
                .id(orders.getId())
                .status(OrderStatusConstant.COMPLETED)
                .build());
    }

    /**
     * 再来一单：把订单中的商品重新加入购物车
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void repetition(Long id) {
        Orders orders = getOwnedOrder(id);
        Long userId = BaseContext.getCurrentId();
        List<OrderDetail> orderDetails = orderDetailMapper.getByOrderId(orders.getId());
        if (orderDetails == null || orderDetails.isEmpty()) {
            throw new OrderBusinessException(MessageConstant.ORDER_NOT_FOUND);
        }

        for (OrderDetail orderDetail : orderDetails) {
            Product product = productMapper.getById(orderDetail.getProductId());
            //商品已不存在或已下架则跳过
            if (product == null || !StatusConstant.ENABLE.equals(product.getStatus())) {
                continue;
            }

            ShoppingCart exist = shoppingCartMapper.getByUserIdAndProductId(userId, product.getId());
            if (exist != null) {
                int newNumber = exist.getNumber() + orderDetail.getNumber();
                if (product.getStock() < newNumber) {
                    throw new ProductBusinessException(MessageConstant.PRODUCT_STOCK_INSUFFICIENT);
                }
                exist.setNumber(newNumber);
                exist.setAmount(exist.getPrice().multiply(BigDecimal.valueOf(newNumber)));
                shoppingCartMapper.updateNumberById(exist);
                continue;
            }

            if (product.getStock() < orderDetail.getNumber()) {
                throw new ProductBusinessException(MessageConstant.PRODUCT_STOCK_INSUFFICIENT);
            }
            //按商品当前价格重新加入购物车
            shoppingCartMapper.insert(ShoppingCart.builder()
                    .userId(userId)
                    .productId(product.getId())
                    .name(product.getName())
                    .image(product.getImage())
                    .price(product.getPrice())
                    .number(orderDetail.getNumber())
                    .amount(product.getPrice().multiply(BigDecimal.valueOf(orderDetail.getNumber())))
                    .createTime(LocalDateTime.now())
                    .build());
        }
    }

    /**
     * 查询订单并校验归属，防止越权访问他人订单
     */
    private Orders getOwnedOrder(Long id) {
        Orders orders = ordersMapper.getById(id);
        Long userId = BaseContext.getCurrentId();
        if (orders == null || userId == null || !userId.equals(orders.getUserId())) {
            throw new OrderBusinessException(MessageConstant.ORDER_NOT_FOUND);
        }
        return orders;
    }

    /**
     * 批量装配订单VO，避免逐条查询明细
     */
    private List<OrderVO> buildOrderVOs(List<Orders> ordersList) {
        if (ordersList == null || ordersList.isEmpty()) {
            return new ArrayList<>();
        }
        List<Long> orderIds = ordersList.stream().map(Orders::getId).collect(Collectors.toList());
        List<OrderDetail> allDetails = orderDetailMapper.getByOrderIds(orderIds);
        Map<Long, List<OrderDetail>> grouped = allDetails == null
                ? Collections.emptyMap()
                : allDetails.stream().collect(Collectors.groupingBy(OrderDetail::getOrderId));

        List<OrderVO> result = new ArrayList<>(ordersList.size());
        for (Orders orders : ordersList) {
            result.add(toOrderVO(orders, grouped.getOrDefault(orders.getId(), Collections.emptyList())));
        }
        return result;
    }

    private OrderVO toOrderVO(Orders orders, List<OrderDetail> orderDetails) {
        List<OrderDetail> details = orderDetails == null ? Collections.emptyList() : orderDetails;
        List<OrderDetailVO> items = details.stream()
                .map(detail -> OrderDetailVO.builder()
                        .id(detail.getId())
                        .productId(detail.getProductId())
                        .name(detail.getName())
                        .image(detail.getImage())
                        .price(detail.getPrice())
                        .number(detail.getNumber())
                        .amount(detail.getAmount())
                        .categoryId(detail.getCategoryId())
                        .build())
                .collect(Collectors.toList());

        int itemCount = details.stream()
                .map(OrderDetail::getNumber)
                .filter(java.util.Objects::nonNull)
                .mapToInt(Integer::intValue)
                .sum();

        return OrderVO.builder()
                .id(orders.getId())
                .orderNo(orders.getOrderNo())
                .status(orders.getStatus())
                .statusText(OrderStatusConstant.toStatusText(orders.getStatus()))
                .totalPrice(orders.getTotalPrice())
                .payStatus(orders.getPayStatus())
                .payTime(formatDateTime(orders.getPayTime()))
                .createTime(formatDateTime(orders.getCreateTime()))
                .receiverName(orders.getReceiverName())
                .receiverPhone(orders.getReceiverPhone())
                .receiverAddress(orders.getReceiverAddress())
                .remark(orders.getRemark())
                .itemCount(itemCount)
                .items(items)
                .build();
    }

    /**
     * 订单号：ORD + yyyyMMddHHmmss + 6位随机数
     */
    private String generateOrderNo() {
        String time = LocalDateTime.now().format(ORDER_NO_FORMATTER);
        String random = String.format("%06d", ThreadLocalRandom.current().nextInt(1000000));
        return "ORD" + time + random;
    }

    private String formatDateTime(LocalDateTime dateTime) {
        return dateTime == null ? null : dateTime.format(DATE_TIME_FORMATTER);
    }
}
