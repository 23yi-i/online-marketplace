package com.mall.service;

import com.mall.dto.ShoppingCartDTO;
import com.mall.vo.CartItemVO;

import java.util.List;

public interface ShoppingCartService {

    /**
     * 添加购物车
     */
    void add(ShoppingCartDTO shoppingCartDTO);

    /**
     * 减少购物车中一个商品
     */
    void sub(ShoppingCartDTO shoppingCartDTO);

    /**
     * 删除购物车中的整行商品
     *
     * @param productId 商品id
     */
    void delete(Long productId);

    /**
     * 查看当前用户购物车
     */
    List<CartItemVO> list();

    /**
     * 清空当前用户购物车
     */
    void clean();
}
