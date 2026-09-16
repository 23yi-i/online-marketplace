package com.mall.controller.user;

import com.mall.dto.PasswordEditDTO;
import com.mall.dto.UserLoginDTO;
import com.mall.dto.UserRegisterDTO;
import com.mall.dto.UserUpdateDTO;
import com.mall.result.Result;
import com.mall.service.UserService;
import com.mall.vo.UserLoginVO;
import com.mall.vo.UserVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/user/user")
@Slf4j
@Api(tags = "C端用户相关接口")
public class UserController {

    @Autowired
    private UserService userService;

    /**
     * 登录
     */
    @PostMapping("/login")
    @ApiOperation("用户登录")
    public Result<UserLoginVO> login(@RequestBody UserLoginDTO userLoginDTO) {
        log.info("用户登录：{}", userLoginDTO.getAccount());
        return Result.success(userService.login(userLoginDTO));
    }

    /**
     * 注册
     */
    @PostMapping("/register")
    @ApiOperation("用户注册")
    public Result register(@RequestBody UserRegisterDTO userRegisterDTO) {
        log.info("用户注册：{}", userRegisterDTO.getAccount());
        userService.register(userRegisterDTO);
        return Result.success();
    }

    /**
     * 查询当前登录用户信息
     */
    @GetMapping("/profile")
    @ApiOperation("查询当前用户信息")
    public Result<UserVO> profile() {
        return Result.success(userService.getProfile());
    }

    /**
     * 修改个人资料
     */
    @PutMapping("/profile")
    @ApiOperation("修改个人资料")
    public Result updateProfile(@RequestBody UserUpdateDTO userUpdateDTO) {
        log.info("修改个人资料：{}", userUpdateDTO);
        userService.updateProfile(userUpdateDTO);
        return Result.success();
    }

    /**
     * 修改密码
     */
    @PutMapping("/password")
    @ApiOperation("修改密码")
    public Result updatePassword(@RequestBody PasswordEditDTO passwordEditDTO) {
        log.info("修改密码");
        userService.updatePassword(passwordEditDTO);
        return Result.success();
    }

    /**
     * 退出登录
     */
    @PostMapping("/logout")
    @ApiOperation("退出登录")
    public Result logout() {
        log.info("退出登录");
        userService.logout();
        return Result.success();
    }
}
