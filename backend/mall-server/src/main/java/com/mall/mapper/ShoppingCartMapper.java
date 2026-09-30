package com.mall.mapper;

import com.mall.entity.ShoppingCart;
import com.mall.vo.CartItemVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ShoppingCartMapper {

    /**
     * 动态条件查询
     */
    List<ShoppingCart> list(ShoppingCart shoppingCart);

    /**
     * 查询指定用户的购物车条目（关联商品表补充分类id）
     */
    List<CartItemVO> listCartItems(@Param("userId") Long userId);

    /**
     * 根据用户id和商品id查询购物车行
     */
    ShoppingCart getByUserIdAndProductId(@Param("userId") Long userId, @Param("productId") Long productId);

    /**
     * 新增购物车行
     */
    void insert(ShoppingCart shoppingCart);

    /**
     * 修改购物车行数量与金额
     */
    void updateNumberById(ShoppingCart shoppingCart);

    /**
     * 根据id删除购物车行
     */
    void deleteById(Long id);

    /**
     * 清空指定用户的购物车
     */
    void deleteByUserId(Long userId);
}
