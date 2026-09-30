package com.mall.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@ApiModel(description = "用户注册参数")
public class UserRegisterDTO implements Serializable {

    @ApiModelProperty("账号")
    private String account;

    @ApiModelProperty("密码（明文）")
    private String password;

    @ApiModelProperty("昵称，不传默认取账号")
    private String name;

    @ApiModelProperty("头像")
    private String avatar;

}
