package com.mall.mapper;

import com.mall.dto.ProductPageQueryDTO;
import com.mall.entity.Product;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ProductMapper {

    /**
     * 商品分页查询（配合 PageHelper 使用）
     */
    List<Product> pageQuery(ProductPageQueryDTO queryDTO);

    /**
     * 根据id查询商品
     */
    Product getById(Long id);

    /**
     * 查询热销商品
     *
     * @param limit 返回条数
     */
    List<Product> listHot(@Param("limit") Integer limit);

    /**
     * 扣减库存并累加销量，库存不足时返回 0（不会更新任何行）
     */
    int deductStock(@Param("id") Long id, @Param("number") Integer number);

    /**
     * 回滚库存并扣减销量（取消订单时使用）
     */
    int restoreStock(@Param("id") Long id, @Param("number") Integer number);
}
