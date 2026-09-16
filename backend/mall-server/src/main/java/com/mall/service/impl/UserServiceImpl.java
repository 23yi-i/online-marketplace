package com.mall.service.impl;

import com.mall.constant.JwtClaimsConstant;
import com.mall.constant.MessageConstant;
import com.mall.constant.RedisKeyConstant;
import com.mall.constant.StatusConstant;
import com.mall.context.BaseContext;
import com.mall.dto.PasswordEditDTO;
import com.mall.dto.UserLoginDTO;
import com.mall.dto.UserRegisterDTO;
import com.mall.dto.UserUpdateDTO;
import com.mall.entity.User;
import com.mall.exception.AccountLockedException;
import com.mall.exception.AccountNotFoundException;
import com.mall.exception.LoginFailedException;
import com.mall.exception.PasswordEditFailedException;
import com.mall.exception.PasswordErrorException;
import com.mall.exception.RegisterFailedException;
import com.mall.mapper.UserMapper;
import com.mall.properties.JwtProperties;
import com.mall.service.UserService;
import com.mall.utils.JwtUtil;
import com.mall.vo.UserLoginVO;
import com.mall.vo.UserVO;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class UserServiceImpl implements UserService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    /**
     * 默认头像，参考前端 mock 数据的风格
     */
    private static final String DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=%s&backgroundColor=b6e3f4";

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private JwtProperties jwtProperties;

    @Autowired
    private StringRedisTemplate stringRedisTemplate;

    /**
     * 账号密码登录
     */
    @Override
    public UserLoginVO login(UserLoginDTO userLoginDTO) {
        String account = userLoginDTO.getAccount();
        String password = userLoginDTO.getPassword();

        //1、校验参数
        if (StringUtils.isBlank(account) || StringUtils.isBlank(password)) {
            throw new LoginFailedException(MessageConstant.ACCOUNT_OR_PASSWORD_EMPTY);
        }

        //2、根据账号查询用户
        User user = userMapper.getByAccount(account);
        if (user == null) {
            throw new AccountNotFoundException(MessageConstant.ACCOUNT_NOT_FOUND);
        }

        //3、判断账号是否被禁用
        if (StatusConstant.DISABLE.equals(user.getStatus())) {
            throw new AccountLockedException(MessageConstant.ACCOUNT_LOCKED);
        }

        //4、比对密码（数据库中存储的是MD5摘要）
        String md5Password = DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8));
        if (!md5Password.equals(user.getPassword())) {
            throw new PasswordErrorException(MessageConstant.PASSWORD_ERROR);
        }

        //5、生成jwt令牌，并写入redis，实现退出登录后令牌立即失效
        Map<String, Object> claims = new HashMap<>();
        claims.put(JwtClaimsConstant.USER_ID, user.getId());
        claims.put(JwtClaimsConstant.ACCOUNT, user.getAccount());
        claims.put(JwtClaimsConstant.NAME, user.getName());
        String token = JwtUtil.createJWT(jwtProperties.getUserSecretKey(), jwtProperties.getUserTtl(), claims);
        stringRedisTemplate.opsForValue().set(RedisKeyConstant.USER_TOKEN + user.getId(), token,
                jwtProperties.getUserTtl(), TimeUnit.MILLISECONDS);

        //6、封装返回结果
        return UserLoginVO.builder()
                .id(user.getId())
                .account(user.getAccount())
                .name(user.getName())
                .avatar(user.getAvatar())
                .registerTime(formatRegisterTime(user.getCreateTime()))
                .token(token)
                .build();
    }

    /**
     * 用户注册
     */
    @Override
    public void register(UserRegisterDTO userRegisterDTO) {
        String account = userRegisterDTO.getAccount();
        String password = userRegisterDTO.getPassword();
        if (StringUtils.isBlank(account) || StringUtils.isBlank(password)) {
            throw new RegisterFailedException(MessageConstant.ACCOUNT_OR_PASSWORD_EMPTY);
        }

        //账号不允许重复
        User exist = userMapper.getByAccount(account);
        if (exist != null) {
            throw new RegisterFailedException(MessageConstant.ALREADY_EXISTS);
        }

        String name = StringUtils.isBlank(userRegisterDTO.getName()) ? account : userRegisterDTO.getName();
        String avatar = StringUtils.isBlank(userRegisterDTO.getAvatar())
                ? String.format(DEFAULT_AVATAR, account)
                : userRegisterDTO.getAvatar();

        User user = User.builder()
                .account(account)
                .password(DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8)))
                .name(name)
                .avatar(avatar)
                .status(StatusConstant.ENABLE)
                .createTime(LocalDateTime.now())
                .updateTime(LocalDateTime.now())
                .build();
        userMapper.insert(user);
    }

    /**
     * 查询当前登录用户信息
     */
    @Override
    public UserVO getProfile() {
        User user = userMapper.getById(BaseContext.getCurrentId());
        if (user == null) {
            throw new AccountNotFoundException(MessageConstant.ACCOUNT_NOT_FOUND);
        }
        return UserVO.builder()
                .id(user.getId())
                .account(user.getAccount())
                .name(user.getName())
                .avatar(user.getAvatar())
                .phone(user.getPhone())
                .registerTime(formatRegisterTime(user.getCreateTime()))
                .build();
    }

    /**
     * 修改当前登录用户资料
     */
    @Override
    public void updateProfile(UserUpdateDTO userUpdateDTO) {
        User user = User.builder()
                .id(BaseContext.getCurrentId())
                .name(userUpdateDTO.getName())
                .avatar(userUpdateDTO.getAvatar())
                .phone(userUpdateDTO.getPhone())
                .build();
        userMapper.update(user);
    }

    /**
     * 修改密码
     */
    @Override
    public void updatePassword(PasswordEditDTO passwordEditDTO) {
        Long userId = BaseContext.getCurrentId();
        User user = userMapper.getById(userId);
        if (user == null) {
            throw new AccountNotFoundException(MessageConstant.ACCOUNT_NOT_FOUND);
        }
        if (StringUtils.isBlank(passwordEditDTO.getOldPassword()) || StringUtils.isBlank(passwordEditDTO.getNewPassword())) {
            throw new PasswordEditFailedException(MessageConstant.PASSWORD_EDIT_FAILED);
        }

        String oldMd5 = DigestUtils.md5DigestAsHex(passwordEditDTO.getOldPassword().getBytes(StandardCharsets.UTF_8));
        if (!oldMd5.equals(user.getPassword())) {
            throw new PasswordEditFailedException(MessageConstant.OLD_PASSWORD_ERROR);
        }

        User update = User.builder()
                .id(userId)
                .password(DigestUtils.md5DigestAsHex(passwordEditDTO.getNewPassword().getBytes(StandardCharsets.UTF_8)))
                .build();
        userMapper.update(update);

        //密码变更后使原有令牌失效，强制重新登录
        stringRedisTemplate.delete(RedisKeyConstant.USER_TOKEN + userId);
    }

    /**
     * 退出登录
     */
    @Override
    public void logout() {
        Long userId = BaseContext.getCurrentId();
        if (userId != null) {
            stringRedisTemplate.delete(RedisKeyConstant.USER_TOKEN + userId);
        }
    }

    /**
     * 注册时间只展示日期部分
     */
    private String formatRegisterTime(LocalDateTime createTime) {
        return createTime == null ? "" : createTime.format(DATE_FORMATTER);
    }
}
