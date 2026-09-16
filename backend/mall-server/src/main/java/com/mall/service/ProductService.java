package com.mall.service;

import com.mall.dto.ProductPageQueryDTO;
import com.mall.result.PageResult;
import com.mall.vo.ProductVO;

import java.util.List;

public interface ProductService {

    /**
     * 商品分页查询
     */
    PageResult pageQuery(ProductPageQueryDTO productPageQueryDTO);

    /**
     * 查询商品详情
     */
    ProductVO getById(Long id);

    /**
     * 查询热销商品
     */
    List<ProductVO> listHot(Integer limit);
}
