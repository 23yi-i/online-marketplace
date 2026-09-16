package com.mall.service;

import com.mall.dto.PasswordEditDTO;
import com.mall.dto.UserLoginDTO;
import com.mall.dto.UserRegisterDTO;
import com.mall.dto.UserUpdateDTO;
import com.mall.vo.UserLoginVO;
import com.mall.vo.UserVO;

public interface UserService {

    /**
     * 账号密码登录
     */
    UserLoginVO login(UserLoginDTO userLoginDTO);

    /**
     * 用户注册
     */
    void register(UserRegisterDTO userRegisterDTO);

    /**
     * 查询当前登录用户信息
     */
    UserVO getProfile();

    /**
     * 修改当前登录用户资料
     */
    void updateProfile(UserUpdateDTO userUpdateDTO);

    /**
     * 修改密码
     */
    void updatePassword(PasswordEditDTO passwordEditDTO);

    /**
     * 退出登录
     */
    void logout();
}
