/**
 * 前后端共享类型定义
 *
 * - `IVo` 系列：与后端 API.md 中的 VO 结构一一对应（字段名与后端保持一致）。
 * - `I` 系列（IProduct / ICartItem / IOrder / IUserInfo / ICategory）：
 *   前端组件直接使用的展示模型，由 `src/api/*.ts` 中的映射函数从 VO 转换而来。
 */

/** 后端 Long 主键在 JSON 中可能序列化为 number 或 string，统一用该类型接收 */
export type IdLike = number | string;

/* ------------------------------------------------------------------ */
/* 前端展示模型（组件侧字段，保持与既有组件完全一致）                       */
/* ------------------------------------------------------------------ */

export interface IProduct {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  imageUrl: string;
}

export interface ICartItem extends IProduct {
  count: number;
}

export interface IOrder {
  id: string;
  orderNo: string;
  createTime: string;
  totalPrice: number;
  status: number;
  statusText: string;
  items: ICartItem[];
}

export interface IUserInfo {
  id: string;
  account: string;
  name: string;
  avatar: string;
  registerTime: string;
}

export interface ICategory {
  id: string;
  name: string;
  sort: number;
  status: number;
  productCount: number;
}

/* ------------------------------------------------------------------ */
/* 通用响应体 / 分页                                                     */
/* ------------------------------------------------------------------ */

/** 统一响应体 `{ code, msg, data }` */
export interface IApiEnvelope<T> {
  code: number;
  msg: string | null;
  data: T;
}

/** 分页响应 `data` 结构 */
export interface IPageResult<T> {
  total: number;
  records: T[];
}

/** 分页请求参数 */
export interface IPageQuery {
  page?: number;
  pageSize?: number;
}

/* ------------------------------------------------------------------ */
/* 用户模块 VO                                                          */
/* ------------------------------------------------------------------ */

export interface IUserLoginVO {
  id: IdLike;
  account: string;
  name: string;
  avatar: string;
  registerTime: string;
  token: string;
}

export interface IUserVO {
  id: IdLike;
  account: string;
  name: string;
  avatar: string;
  registerTime: string;
}

/* ------------------------------------------------------------------ */
/* 分类模块 VO                                                          */
/* ------------------------------------------------------------------ */

export interface ICategoryVO {
  id: IdLike;
  name: string;
  sort: number;
  status: number;
  productCount: number;
}

/* ------------------------------------------------------------------ */
/* 商品模块 VO                                                          */
/* ------------------------------------------------------------------ */

export interface IProductVO {
  id: IdLike;
  name: string;
  price: number;
  image: string;
  description?: string;
  categoryId: IdLike;
  categoryName?: string;
  stock?: number;
  sales?: number;
  status?: number;
}

/* ------------------------------------------------------------------ */
/* 购物车模块 VO                                                        */
/* ------------------------------------------------------------------ */

export interface ICartItemVO {
  /** 购物车行 id */
  id: IdLike;
  productId: IdLike;
  name: string;
  image: string;
  price: number;
  /** 数量 */
  number: number;
  /** 小计（服务端计算） */
  amount?: number;
  categoryId: IdLike;
}

/* ------------------------------------------------------------------ */
/* 订单模块 VO                                                          */
/* ------------------------------------------------------------------ */

/** 订单明细，结构与购物车行一致 */
export type IOrderItemVO = ICartItemVO;

export interface IOrderVO {
  id: IdLike;
  orderNo: string;
  status: number;
  statusText: string;
  totalPrice: number;
  payStatus?: number;
  payTime?: string | null;
  createTime: string;
  receiverName?: string;
  receiverPhone?: string;
  receiverAddress?: string;
  remark?: string;
  itemCount?: number;
  items: IOrderItemVO[];
}

/** 提交订单响应 */
export interface IOrderSubmitVO {
  id: IdLike;
  orderNo: string;
  totalPrice: number;
  createTime: string;
  status: number;
  statusText: string;
}

/** 支付订单响应 */
export interface IOrderPaymentVO {
  orderNo: string;
  payStatus: number;
  payTime: string;
  status: number;
  statusText: string;
}
