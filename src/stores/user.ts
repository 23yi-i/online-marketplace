import { defineStore } from 'pinia';
import { ref } from 'vue';
import { ApiError, setToken } from '@/api/request';
import * as userApi from '@/api/user';
import type { IUserInfo } from '@/api/types';

export type { IUserInfo };

/** 是否属于业务失败（code === 0，如账号密码错误）；网络异常 / HTTP 错误返回 false */
function isBusinessError(error: unknown): boolean {
  return error instanceof ApiError && error.code === 0;
}

function toMessage(error: unknown, fallback: string): string {
  const message = (error as Error | undefined)?.message;
  return message && message.trim() ? message : fallback;
}

export const useUserStore = defineStore(
  'user',
  () => {
    /** 登录态 */
    const isLogin = ref(false);
    /** 服务端下发的 token，持久化后用于刷新页面恢复登录态 */
    const token = ref('');
    /** 当前用户信息（来自 /user/user/profile 或登录接口） */
    const userInfo = ref<IUserInfo | null>(null);
    /** 登录失败提示：业务失败固定为「账号或密码错误」，网络异常保留原始文案 */
    const loginError = ref('');
    const loading = ref(false);

    /** 清空内存中的登录态与 token */
    const reset = () => {
      isLogin.value = false;
      token.value = '';
      userInfo.value = null;
      loginError.value = '';
      setToken(null);
    };

    /**
     * 登录：调用后端接口，成功写入 token + userInfo。
     * 失败（账号密码错误 / 网络异常）返回 false，不抛异常，提示见 `loginError`。
     */
    const login = async (account: string, password: string): Promise<boolean> => {
      loginError.value = '';
      loading.value = true;
      try {
        const result = await userApi.login({ account, password });
        token.value = result.token;
        userInfo.value = result.userInfo;
        isLogin.value = true;
        setToken(result.token);
        return true;
      } catch (error) {
        loginError.value = isBusinessError(error)
          ? '账号或密码错误'
          : toMessage(error, '登录失败，请稍后重试');
        return false;
      } finally {
        loading.value = false;
      }
    };

    /** 注册：成功返回 { success: true }，失败返回后端提示（如「用户已存在」） */
    const register = async (
      account: string,
      password: string,
      name?: string
    ): Promise<{ success: boolean; message: string }> => {
      try {
        await userApi.register({ account, password, name });
        return { success: true, message: '' };
      } catch (error) {
        return {
          success: false,
          message: toMessage(error, '注册失败，请稍后重试'),
        };
      }
    };

    /** 退出登录：先通知服务端使 token 失效，再清理本地状态 */
    const logout = async (): Promise<void> => {
      const current = token.value;
      reset();
      if (!current) return;
      try {
        setToken(current);
        await userApi.logout();
      } catch {
        // 服务端登出失败不影响本地清理（token 过期时也会走这里）
      } finally {
        setToken(null);
      }
    };

    /** 用持久化的 token 拉取用户信息，校验会话是否仍然有效 */
    const fetchProfile = async (): Promise<boolean> => {
      if (!token.value) {
        reset();
        return false;
      }
      setToken(token.value);
      try {
        const info = await userApi.getProfile();
        userInfo.value = info;
        isLogin.value = true;
        return true;
      } catch {
        reset();
        return false;
      }
    };

    return {
      isLogin,
      token,
      userInfo,
      loginError,
      loading,
      login,
      register,
      logout,
      fetchProfile,
      reset,
    };
  },
  {
    persist: {
      key: 'vue-shop-user',
      storage: localStorage,
      paths: ['isLogin', 'userInfo', 'token'],
    },
  }
);
