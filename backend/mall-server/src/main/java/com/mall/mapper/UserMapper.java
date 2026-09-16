package com.mall.mapper;

import com.mall.entity.User;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper {

    /**
     * 根据账号查询用户
     */
    User getByAccount(String account);

    /**
     * 根据id查询用户
     */
    User getById(Long id);

    /**
     * 新增用户
     */
    void insert(User user);

    /**
     * 动态修改用户信息
     */
    void update(User user);
}
