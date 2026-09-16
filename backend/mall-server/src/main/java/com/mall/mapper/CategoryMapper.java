package com.mall.mapper;

import com.mall.entity.Category;
import com.mall.vo.CategoryVO;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface CategoryMapper {

    /**
     * 查询分类列表，并统计每个分类下上架的商品数量
     *
     * @param status 分类状态，为 null 时查询全部
     */
    List<CategoryVO> listWithProductCount(Integer status);

    /**
     * 根据id查询分类
     */
    Category getById(Long id);
}
