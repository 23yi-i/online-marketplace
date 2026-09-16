package com.mall.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@ApiModel(description = "用户登录参数")
public class UserLoginDTO implements Serializable {

    @ApiModelProperty("账号")
    private String account;

    @ApiModelProperty("密码（明文）")
    private String password;

}
