package com.mall.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.mall.constant.MessageConstant;
import com.mall.constant.StatusConstant;
import com.mall.dto.ProductPageQueryDTO;
import com.mall.entity.Product;
import com.mall.exception.ProductBusinessException;
import com.mall.mapper.CategoryMapper;
import com.mall.mapper.ProductMapper;
import com.mall.result.PageResult;
import com.mall.service.ProductService;
import com.mall.vo.CategoryVO;
import com.mall.vo.ProductVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
public class ProductServiceImpl implements ProductService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_PAGE_SIZE = 10;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private CategoryMapper categoryMapper;

    /**
     * 商品分页查询
     */
    @Override
    public PageResult pageQuery(ProductPageQueryDTO productPageQueryDTO) {
        int page = productPageQueryDTO.getPage() == null || productPageQueryDTO.getPage() < 1
                ? DEFAULT_PAGE : productPageQueryDTO.getPage();
        int pageSize = productPageQueryDTO.getPageSize() == null || productPageQueryDTO.getPageSize() < 1
                ? DEFAULT_PAGE_SIZE : productPageQueryDTO.getPageSize();

        PageHelper.startPage(page, pageSize);
        List<Product> products = productMapper.pageQuery(productPageQueryDTO);
        Page<Product> productPage = (Page<Product>) products;

        Map<Long, String> categoryNames = categoryNameMap();
        List<ProductVO> records = products.stream()
                .map(product -> toProductVO(product, categoryNames))
                .collect(Collectors.toList());

        return new PageResult(productPage.getTotal(), records);
    }

    /**
     * 查询商品详情
     */
    @Override
    public ProductVO getById(Long id) {
        Product product = productMapper.getById(id);
        if (product == null) {
            throw new ProductBusinessException(MessageConstant.PRODUCT_NOT_FOUND);
        }
        if (!StatusConstant.ENABLE.equals(product.getStatus())) {
            throw new ProductBusinessException(MessageConstant.PRODUCT_OFF_SALE);
        }
        return toProductVO(product, categoryNameMap());
    }

    /**
     * 查询热销商品
     */
    @Override
    public List<ProductVO> listHot(Integer limit) {
        int size = limit == null || limit < 1 ? 8 : limit;
        List<Product> products = productMapper.listHot(size);
        Map<Long, String> categoryNames = categoryNameMap();
        return products.stream()
                .map(product -> toProductVO(product, categoryNames))
                .collect(Collectors.toList());
    }

    /**
     * 分类id -> 分类名称
     */
    private Map<Long, String> categoryNameMap() {
        List<CategoryVO> categories = categoryMapper.listWithProductCount(null);
        Map<Long, String> map = new HashMap<>();
        if (categories != null) {
            for (CategoryVO category : categories) {
                map.put(category.getId(), category.getName());
            }
        }
        return map;
    }

    private ProductVO toProductVO(Product product, Map<Long, String> categoryNames) {
        return ProductVO.builder()
                .id(product.getId())
                .name(product.getName())
                .price(product.getPrice())
                .image(product.getImage())
                .description(product.getDescription())
                .categoryId(product.getCategoryId())
                .categoryName(categoryNames.get(product.getCategoryId()))
                .stock(product.getStock())
                .sales(product.getSales())
                .status(product.getStatus())
                .build();
    }
}
