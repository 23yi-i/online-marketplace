package com.mall.controller.user;

import com.mall.result.Result;
import com.mall.service.CategoryService;
import com.mall.vo.CategoryVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/user/category")
@Slf4j
@Api(tags = "C端分类相关接口")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    /**
     * 分类列表
     */
    @GetMapping("/list")
    @ApiOperation("查询分类列表")
    public Result<List<CategoryVO>> list() {
        log.info("查询分类列表");
        return Result.success(categoryService.list());
    }
}
