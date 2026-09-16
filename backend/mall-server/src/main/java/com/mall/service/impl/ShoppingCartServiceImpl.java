package com.mall.service.impl;

import com.mall.constant.MessageConstant;
import com.mall.constant.StatusConstant;
import com.mall.context.BaseContext;
import com.mall.dto.ShoppingCartDTO;
import com.mall.entity.Product;
import com.mall.entity.ShoppingCart;
import com.mall.exception.ProductBusinessException;
import com.mall.exception.ShoppingCartBusinessException;
import com.mall.mapper.ProductMapper;
import com.mall.mapper.ShoppingCartMapper;
import com.mall.service.ShoppingCartService;
import com.mall.vo.CartItemVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
public class ShoppingCartServiceImpl implements ShoppingCartService {

    @Autowired
    private ShoppingCartMapper shoppingCartMapper;

    @Autowired
    private ProductMapper productMapper;

    /**
     * 添加购物车：已存在则数量累加，不存在则新增一条
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void add(ShoppingCartDTO shoppingCartDTO) {
        Long userId = BaseContext.getCurrentId();
        if (shoppingCartDTO.getProductId() == null) {
            throw new ProductBusinessException(MessageConstant.PRODUCT_NOT_FOUND);
        }
        int number = shoppingCartDTO.getNumber() == null || shoppingCartDTO.getNumber() < 1
                ? 1 : shoppingCartDTO.getNumber();

        //1、校验商品是否可购买
        Product product = productMapper.getById(shoppingCartDTO.getProductId());
        if (product == null) {
            throw new ProductBusinessException(MessageConstant.PRODUCT_NOT_FOUND);
        }
        if (!StatusConstant.ENABLE.equals(product.getStatus())) {
            throw new ProductBusinessException(MessageConstant.PRODUCT_OFF_SALE);
        }

        //2、判断当前商品是否已经在购物车中
        ShoppingCart exist = shoppingCartMapper.getByUserIdAndProductId(userId, product.getId());
        if (exist != null) {
            //已存在，只需要累加数量并重新计算金额
            int newNumber = exist.getNumber() + number;
            if (product.getStock() < newNumber) {
                throw new ProductBusinessException(MessageConstant.PRODUCT_STOCK_INSUFFICIENT);
            }
            exist.setNumber(newNumber);
            exist.setAmount(exist.getPrice().multiply(BigDecimal.valueOf(newNumber)));
            shoppingCartMapper.updateNumberById(exist);
            return;
        }

        //3、不存在，校验库存后新增一条购物车数据
        if (product.getStock() < number) {
            throw new ProductBusinessException(MessageConstant.PRODUCT_STOCK_INSUFFICIENT);
        }
        ShoppingCart shoppingCart = ShoppingCart.builder()
                .userId(userId)
                .productId(product.getId())
                .name(product.getName())
                .image(product.getImage())
                .price(product.getPrice())
                .number(number)
                .amount(product.getPrice().multiply(BigDecimal.valueOf(number)))
                .createTime(LocalDateTime.now())
                .build();
        shoppingCartMapper.insert(shoppingCart);
    }

    /**
     * 减少购物车中一个商品，数量为1时直接删除
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void sub(ShoppingCartDTO shoppingCartDTO) {
        Long userId = BaseContext.getCurrentId();
        if (shoppingCartDTO.getProductId() == null) {
            throw new ShoppingCartBusinessException(MessageConstant.SHOPPING_CART_ITEM_NOT_FOUND);
        }

        ShoppingCart shoppingCart = shoppingCartMapper.getByUserIdAndProductId(userId, shoppingCartDTO.getProductId());
        if (shoppingCart == null) {
            throw new ShoppingCartBusinessException(MessageConstant.SHOPPING_CART_ITEM_NOT_FOUND);
        }

        if (shoppingCart.getNumber() == null || shoppingCart.getNumber() <= 1) {
            //当前商品在购物车中的数量为1，直接删除该行
            shoppingCartMapper.deleteById(shoppingCart.getId());
            return;
        }

        //数量不为1，修改数量与金额
        int newNumber = shoppingCart.getNumber() - 1;
        shoppingCart.setNumber(newNumber);
        shoppingCart.setAmount(shoppingCart.getPrice().multiply(BigDecimal.valueOf(newNumber)));
        shoppingCartMapper.updateNumberById(shoppingCart);
    }

    /**
     * 删除购物车中的整行商品
     */
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Long productId) {
        Long userId = BaseContext.getCurrentId();
        if (productId == null) {
            throw new ShoppingCartBusinessException(MessageConstant.SHOPPING_CART_ITEM_NOT_FOUND);
        }
        ShoppingCart shoppingCart = shoppingCartMapper.getByUserIdAndProductId(userId, productId);
        if (shoppingCart == null) {
            throw new ShoppingCartBusinessException(MessageConstant.SHOPPING_CART_ITEM_NOT_FOUND);
        }
        shoppingCartMapper.deleteById(shoppingCart.getId());
    }

    /**
     * 查看当前用户购物车
     */
    @Override
    public List<CartItemVO> list() {
        return shoppingCartMapper.listCartItems(BaseContext.getCurrentId());
    }

    /**
     * 清空当前用户购物车
     */
    @Override
    public void clean() {
        shoppingCartMapper.deleteByUserId(BaseContext.getCurrentId());
    }
}
