package com.mall.service.impl;

import com.mall.constant.StatusConstant;
import com.mall.mapper.CategoryMapper;
import com.mall.service.CategoryService;
import com.mall.vo.CategoryVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class CategoryServiceImpl implements CategoryService {

    @Autowired
    private CategoryMapper categoryMapper;

    /**
     * 查询启用状态的分类列表，结果写入 redis 缓存
     */
    @Override
    @Cacheable(cacheNames = "category", key = "'list'")
    public List<CategoryVO> list() {
        log.info("查询分类列表（未命中缓存）");
        return categoryMapper.listWithProductCount(StatusConstant.ENABLE);
    }
}
