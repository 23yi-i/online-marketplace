/**
 * 用户模块接口 `/user/user`
 * 见 backend/API.md 第 2 节
 */
import { ApiError, get, post, put } from './request';
import type { IdLike, IUserInfo, IUserLoginVO, IUserVO } from './types';

export interface ILoginParams {
  account: string;
  password: string;
}

export interface IRegisterParams {
  account: string;
  password: string;
  /** 可省略，省略时后端默认取 account */
  name?: string;
}

export interface IUpdateProfileParams {
  name?: string;
  avatar?: string;
}

export interface IUpdatePasswordParams {
  oldPassword: string;
  newPassword: string;
}

function toId(value: IdLike | undefined | null): string {
  return value === undefined || value === null ? '' : String(value);
}

/** UserVO / UserLoginVO → 前端 IUserInfo */
function toUserInfo(vo: IUserVO | IUserLoginVO | null): IUserInfo {
  return {
    id: toId(vo?.id),
    account: vo?.account ?? '',
    name: vo?.name ?? '',
    avatar: vo?.avatar ?? '',
    registerTime: vo?.registerTime ?? '',
  };
}

export interface ILoginResult {
  token: string;
  userInfo: IUserInfo;
}

/** 2.1 登录（免登录接口） */
export async function login(params: ILoginParams): Promise<ILoginResult> {
  let vo: IUserLoginVO;
  try {
    vo = await post<IUserLoginVO>('/user/user/login', {
      account: params.account,
      password: params.password,
    });
  } catch (error) {
    // 按 API.md 约定账号/密码错误应返回 code=0；若后端误用 401，这里归一化为业务失败，
    // 避免登录页把「密码错误」显示成「登录已过期」
    if (error instanceof ApiError && error.code === 401) {
      throw new ApiError('账号或密码错误', 0);
    }
    throw error;
  }

  const token = vo?.token ? String(vo.token) : '';
  if (!token) {
    throw new Error('登录失败：服务端未返回 token');
  }
  return { token, userInfo: toUserInfo(vo) };
}

/** 2.2 注册（免登录接口） */
export async function register(params: IRegisterParams): Promise<void> {
  const body: Record<string, string> = {
    account: params.account,
    password: params.password,
  };
  if (params.name) body.name = params.name;
  await post<null>('/user/user/register', body);
}

/** 2.3 查询当前用户信息（需 token） */
export async function getProfile(): Promise<IUserInfo> {
  const vo = await get<IUserVO>('/user/user/profile');
  return toUserInfo(vo);
}

/** 2.4 修改个人资料（需 token） */
export async function updateProfile(params: IUpdateProfileParams): Promise<void> {
  const body: Record<string, string> = {};
  if (params.name !== undefined) body.name = params.name;
  if (params.avatar !== undefined) body.avatar = params.avatar;
  await put<null>('/user/user/profile', body);
}

/** 2.5 修改密码（需 token） */
export async function updatePassword(params: IUpdatePasswordParams): Promise<void> {
  await put<null>('/user/user/password', {
    oldPassword: params.oldPassword,
    newPassword: params.newPassword,
  });
}

/** 2.6 退出登录（需 token，服务端使旧 token 立即失效） */
export async function logout(): Promise<void> {
  await post<null>('/user/user/logout');
}
