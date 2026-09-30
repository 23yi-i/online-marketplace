/**
 * 统一请求层（原生 fetch，无第三方依赖）
 *
 * 约定见 backend/API.md：
 * - 统一前缀 `/user`，开发环境由 Vite 代理把 `/api` 转发到 `http://localhost:8081`（去掉 `/api`）。
 *   （商城后端固定 8081；8080 留给苍穹外卖 Smart-ordering-system，两者 /user/** 路径大量重名）
 * - 响应体固定为 `{ code, msg, data }`，`code === 1` 成功，其余为失败并携带 `msg`。
 * - 需登录接口通过请求头 `authentication: <token>` 携带 token。
 * - token 失效 / 过期 → HTTP 401，需清空登录态并跳转 `/user`。
 */
import type { IApiEnvelope } from './types';

/** 开发代理前缀，Vite 会把 `/api` 转发到后端（去掉该前缀） */
export const BASE_URL = '/api';

/** 请求头中的 token 字段名 */
export const AUTH_HEADER = 'authentication';

/** 用户 store 的持久化 key（pinia-plugin-persistedstate） */
const AUTH_STORAGE_KEY = 'vue-shop-user';

/** 登录页 hash 路径（router 使用 createWebHashHistory） */
const LOGIN_HASH = '#/user';

/** 业务/网络异常，`code` 为 null 表示未拿到业务响应（网络或解析失败） */
export class ApiError extends Error {
  code: number | null;

  constructor(message: string, code: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

/* ------------------------------------------------------------------ */
/* token 持有者（独立于 store，避免 api ⇄ store 循环依赖）                 */
/* ------------------------------------------------------------------ */

let memoryToken: string | null = null;
let memoryTokenReady = false;

function readPersistedToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string } | null;
    return parsed?.token ? String(parsed.token) : null;
  } catch {
    return null;
  }
}

/** 写入内存 token（null 表示退出登录） */
export function setToken(token: string | null): void {
  memoryToken = token ? String(token) : null;
  memoryTokenReady = true;
}

/** 读取当前 token：优先内存，其次持久化的用户 store */
export function getToken(): string | null {
  if (memoryTokenReady) return memoryToken;
  return readPersistedToken();
}

/* ------------------------------------------------------------------ */
/* 401 统一处理                                                         */
/* ------------------------------------------------------------------ */

type UnauthorizedHandler = () => void;

const unauthorizedHandlers: UnauthorizedHandler[] = [];

/** 注册 401 回调（由 main.ts 注入，用于清空内存中的登录态） */
export function onUnauthorized(handler: UnauthorizedHandler): void {
  unauthorizedHandlers.push(handler);
}

function redirectToLogin(): void {
  try {
    if (window.location.hash.startsWith(LOGIN_HASH)) return;
    window.location.hash = LOGIN_HASH;
  } catch {
    /* 非浏览器环境忽略 */
  }
}

/** 清空登录态（内存 + localStorage）并跳转登录页 */
function handleUnauthorized(): void {
  memoryToken = null;
  memoryTokenReady = true;
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
  unauthorizedHandlers.forEach((handler) => {
    try {
      handler();
    } catch {
      /* 单个回调失败不影响其他处理 */
    }
  });
  redirectToLogin();
}

/* ------------------------------------------------------------------ */
/* 核心请求                                                             */
/* ------------------------------------------------------------------ */

export interface IRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  /** query 参数，值为 undefined / null / '' 时会被忽略 */
  query?: Record<string, unknown>;
  /** 请求体，会被 JSON 序列化 */
  body?: unknown;
}

function buildUrl(path: string, query?: Record<string, unknown>): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const full = `${BASE_URL}${normalized}`;
  if (!query) return full;

  const params = new URLSearchParams();
  Object.keys(query).forEach((key) => {
    const value = query[key];
    if (value === undefined || value === null || value === '') return;
    params.append(key, String(value));
  });
  const qs = params.toString();
  return qs ? `${full}?${qs}` : full;
}

/**
 * 发起请求并拆解 `{ code, msg, data }` 信封。
 * 成功返回 `data`，失败（含网络异常 / 解析失败 / 业务失败 / 401）统一 reject `ApiError`。
 */
export async function request<T>(
  path: string,
  options: IRequestOptions = {}
): Promise<T> {
  const url = buildUrl(path, options.query);
  const headers: Record<string, string> = { Accept: 'application/json' };

  const token = getToken();
  if (token) headers[AUTH_HEADER] = token;

  const init: RequestInit = { method: options.method ?? 'GET', headers };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError('网络异常，请检查后端服务是否启动');
  }

  if (response.status === 401) {
    handleUnauthorized();
    throw new ApiError('登录已过期，请重新登录', 401);
  }

  let raw = '';
  try {
    raw = await response.text();
  } catch {
    throw new ApiError('服务响应读取失败，请稍后重试');
  }

  let envelope: IApiEnvelope<T> | null = null;
  if (raw) {
    try {
      envelope = JSON.parse(raw) as IApiEnvelope<T>;
    } catch {
      throw new ApiError(`服务响应解析失败（HTTP ${response.status}）`);
    }
  }

  if (!response.ok) {
    const msg = envelope?.msg;
    throw new ApiError(
      msg ? String(msg) : `请求失败（HTTP ${response.status}）`,
      envelope?.code ?? response.status
    );
  }

  if (!envelope) {
    throw new ApiError('服务响应为空，请稍后重试');
  }

  if (envelope.code !== 1) {
    throw new ApiError(
      envelope.msg ? String(envelope.msg) : '请求失败，请稍后重试',
      envelope.code
    );
  }

  return envelope.data;
}

/* ------------------------------------------------------------------ */
/* 便捷方法                                                             */
/* ------------------------------------------------------------------ */

export function get<T>(path: string, query?: Record<string, unknown>): Promise<T> {
  return request<T>(path, { method: 'GET', query });
}

export function post<T>(
  path: string,
  body?: unknown,
  query?: Record<string, unknown>
): Promise<T> {
  return request<T>(path, { method: 'POST', body: body ?? {}, query });
}

export function put<T>(
  path: string,
  body?: unknown,
  query?: Record<string, unknown>
): Promise<T> {
  return request<T>(path, { method: 'PUT', body: body ?? {}, query });
}

export function del<T>(path: string, query?: Record<string, unknown>): Promise<T> {
  return request<T>(path, { method: 'DELETE', query });
}

export default request;
