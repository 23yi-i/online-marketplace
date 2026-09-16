package com.mall.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@ApiModel(description = "商品分页查询参数")
public class ProductPageQueryDTO implements Serializable {

    @ApiModelProperty("分类id")
    private Long categoryId;

    @ApiModelProperty("商品名称（模糊查询）")
    private String name;

    @ApiModelProperty("页码，默认1")
    private Integer page;

    @ApiModelProperty("每页记录数，默认10")
    private Integer pageSize;

    @ApiModelProperty("排序方式：price_asc / price_desc / sales，默认按sort升序")
    private String sort;

}
