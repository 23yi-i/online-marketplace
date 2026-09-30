package com.mall.exception;

/**
 * 修改密码失败异常
 */
public class PasswordEditFailedException extends BaseException {

    public PasswordEditFailedException() {
    }

    public PasswordEditFailedException(String msg) {
        super(msg);
    }

}
