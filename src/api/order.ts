/**
 * 订单模块接口 `/user/order`
 * 见 backend/API.md 第 6 节
 */
import { get, post, put } from './request';
import { mapCartItem } from './cart';
import type {
  IOrder,
  IOrderPaymentVO,
  IOrderSubmitVO,
  IOrderVO,
  IPageResult,
  IdLike,
} from './types';

export interface ISubmitOrderParams {
  receiverName?: string;
  receiverPhone?: string;
  receiverAddress?: string;
  remark?: string;
}

export interface IOrderQuery {
  page?: number;
  pageSize?: number;
  /** 订单状态过滤：1 待付款 / 2 待发货 / 3 待收货 / 4 已完成 / 5 已取消 */
  status?: number;
}

export interface IOrderPage {
  total: number;
  records: IOrder[];
}

/** OrderVO → 前端 IOrder */
export function mapOrder(vo: IOrderVO): IOrder {
  return {
    id: vo?.id === undefined || vo?.id === null ? '' : String(vo.id),
    orderNo: vo?.orderNo ?? '',
    createTime: vo?.createTime ?? '',
    totalPrice: Number(vo?.totalPrice ?? 0),
    status: Number(vo?.status ?? 0),
    statusText: vo?.statusText ?? '',
    items: (vo?.items ?? []).map(mapCartItem),
  };
}

/** OrderSubmitVO → 前端 IOrder（提交接口不返回明细，明细由历史订单接口补全） */
export function mapSubmitOrder(vo: IOrderSubmitVO | null): IOrder {
  return {
    id: vo?.id === undefined || vo?.id === null ? '' : String(vo.id),
    orderNo: vo?.orderNo ?? '',
    createTime: vo?.createTime ?? '',
    totalPrice: Number(vo?.totalPrice ?? 0),
    status: Number(vo?.status ?? 0),
    statusText: vo?.statusText ?? '',
    items: [],
  };
}

/** 6.1 提交订单（需 token）：读取当前用户购物车、校验并扣减库存、生成订单、清空购物车 */
export async function submitOrder(
  params: ISubmitOrderParams = {}
): Promise<IOrder> {
  const body: Record<string, string> = {};
  if (params.receiverName) body.receiverName = params.receiverName;
  if (params.receiverPhone) body.receiverPhone = params.receiverPhone;
  if (params.receiverAddress) body.receiverAddress = params.receiverAddress;
  if (params.remark) body.remark = params.remark;

  const vo = await post<IOrderSubmitVO>('/user/order/submit', body);
  return mapSubmitOrder(vo);
}

/** 6.2 支付订单（需 token，模拟支付） */
export async function payOrder(orderNo: string): Promise<IOrderPaymentVO> {
  const vo = await post<IOrderPaymentVO>('/user/order/payment', { orderNo });
  return {
    orderNo: vo?.orderNo ?? orderNo,
    payStatus: Number(vo?.payStatus ?? 0),
    payTime: vo?.payTime ?? '',
    status: Number(vo?.status ?? 0),
    statusText: vo?.statusText ?? '',
  };
}

/** 6.3 历史订单分页（需 token） */
export async function pageOrders(query: IOrderQuery = {}): Promise<IOrderPage> {
  const data = await get<IPageResult<IOrderVO>>('/user/order/history', {
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 10,
    status: query.status,
  });

  return {
    total: Number(data?.total ?? 0),
    records: (data?.records ?? []).map(mapOrder),
  };
}

/** 6.4 订单详情（需 token） */
export async function getOrder(id: IdLike): Promise<IOrder> {
  const vo = await get<IOrderVO>(`/user/order/${id}`);
  return mapOrder(vo);
}

/** 6.5 取消订单（需 token），仅待付款 / 待发货可取消 */
export async function cancelOrder(id: IdLike): Promise<void> {
  await put<null>(`/user/order/cancel/${id}`);
}

/** 6.6 确认收货（需 token），仅待收货可确认 */
export async function confirmOrder(id: IdLike): Promise<void> {
  await put<null>(`/user/order/confirm/${id}`);
}

/** 6.7 再来一单（需 token），把订单明细重新加入购物车 */
export async function repeatOrder(id: IdLike): Promise<void> {
  await post<null>(`/user/order/repetition/${id}`);
}
