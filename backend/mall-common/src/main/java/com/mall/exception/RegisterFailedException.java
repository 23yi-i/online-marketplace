package com.mall.exception;

/**
 * 注册失败异常
 */
public class RegisterFailedException extends BaseException {

    public RegisterFailedException() {
    }

    public RegisterFailedException(String msg) {
        super(msg);
    }

}
