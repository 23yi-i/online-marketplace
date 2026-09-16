package com.mall.service;

import com.mall.vo.CategoryVO;

import java.util.List;

public interface CategoryService {

    /**
     * 查询启用状态的分类列表
     */
    List<CategoryVO> list();
}
