package com.mall.interceptor;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mall.constant.JwtClaimsConstant;
import com.mall.constant.MessageConstant;
import com.mall.constant.RedisKeyConstant;
import com.mall.context.BaseContext;
import com.mall.json.JacksonObjectMapper;
import com.mall.properties.JwtProperties;
import com.mall.result.Result;
import com.mall.utils.JwtUtil;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;

/**
 * jwt令牌校验的拦截器
 */
@Component
@Slf4j
public class JwtTokenUserInterceptor implements HandlerInterceptor {

    private static final ObjectMapper OBJECT_MAPPER = new JacksonObjectMapper();

    @Autowired
    private JwtProperties jwtProperties;

    @Autowired
    private StringRedisTemplate stringRedisTemplate;

    /**
     * 校验jwt
     *
     * @param request
     * @param response
     * @param handler
     * @return
     * @throws Exception
     */
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        //判断当前拦截到的是Controller的方法还是其他资源
        if (!(handler instanceof HandlerMethod)) {
            //当前拦截到的不是动态方法，直接放行
            return true;
        }

        //1、从请求头中获取令牌
        String token = request.getHeader(jwtProperties.getUserTokenName());

        //2、校验令牌
        try {
            log.info("jwt校验:{}", token);
            Claims claims = JwtUtil.parseJWT(jwtProperties.getUserSecretKey(), token);
            Long userId = Long.valueOf(claims.get(JwtClaimsConstant.USER_ID).toString());

            //3、校验 redis 中的登录令牌，实现退出登录后令牌立即失效、同一账号单端登录
            String cachedToken = stringRedisTemplate.opsForValue().get(RedisKeyConstant.USER_TOKEN + userId);
            if (cachedToken == null || !cachedToken.equals(token)) {
                log.info("令牌已失效，userId：{}", userId);
                writeUnauthorized(response);
                return false;
            }

            log.info("当前用户id：{}", userId);
            BaseContext.setCurrentId(userId);

            //4、通过，放行
            return true;
        } catch (Exception ex) {
            //5、不通过，响应401状态码
            writeUnauthorized(response);
            return false;
        }
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        BaseContext.removeCurrentId();
    }

    /**
     * 响应 401 状态码，并写入统一的返回结果
     */
    private void writeUnauthorized(HttpServletResponse response) throws Exception {
        response.setStatus(401);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(OBJECT_MAPPER.writeValueAsString(Result.error(MessageConstant.USER_NOT_LOGIN)));
    }
}
