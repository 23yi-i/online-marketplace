package com.mall.controller.user;

import com.mall.dto.ProductPageQueryDTO;
import com.mall.result.PageResult;
import com.mall.result.Result;
import com.mall.service.ProductService;
import com.mall.vo.ProductVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/user/product")
@Slf4j
@Api(tags = "C端商品相关接口")
public class ProductController {

    @Autowired
    private ProductService productService;

    /**
     * 商品分页查询
     */
    @GetMapping("/list")
    @ApiOperation("商品分页查询")
    public Result<PageResult> page(ProductPageQueryDTO productPageQueryDTO) {
        log.info("商品分页查询：{}", productPageQueryDTO);
        return Result.success(productService.pageQuery(productPageQueryDTO));
    }

    /**
     * 热销商品
     */
    @GetMapping("/hot")
    @ApiOperation("查询热销商品")
    public Result<List<ProductVO>> hot(@RequestParam(required = false) Integer limit) {
        log.info("查询热销商品，limit：{}", limit);
        return Result.success(productService.listHot(limit));
    }

    /**
     * 商品详情
     */
    @GetMapping("/{id}")
    @ApiOperation("查询商品详情")
    public Result<ProductVO> getById(@PathVariable Long id) {
        log.info("查询商品详情，id：{}", id);
        return Result.success(productService.getById(id));
    }
}
