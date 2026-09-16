/**
 * 购物车模块接口 `/user/shoppingCart`
 * 见 backend/API.md 第 5 节（购物车落库，按 userId 隔离，金额由服务端计算）
 */
import { del, get, post } from './request';
import type { ICartItem, ICartItemVO, IdLike } from './types';

/** 后端 Long 主键：能转数字就转数字，避免 Jackson 解析字符串 */
function toNumericId(id: IdLike): IdLike {
  const num = Number(id);
  return Number.isNaN(num) ? id : num;
}

/** CartItemVO → 前端 ICartItem（`id` 取商品 id，与组件 key / 删除逻辑保持一致） */
export function mapCartItem(vo: ICartItemVO): ICartItem {
  const productId = vo?.productId ?? vo?.id;
  return {
    id: productId === undefined || productId === null ? '' : String(productId),
    name: vo?.name ?? '',
    price: Number(vo?.price ?? 0),
    categoryId:
      vo?.categoryId === undefined || vo?.categoryId === null
        ? ''
        : String(vo.categoryId),
    imageUrl: vo?.image ?? '',
    count: Number(vo?.number ?? 0),
  };
}

/** 5.1 添加购物车（需 token），已存在则数量累加 */
export async function addToCart(productId: IdLike, number = 1): Promise<void> {
  await post<null>('/user/shoppingCart/add', {
    productId: toNumericId(productId),
    number,
  });
}

/** 5.2 减少购物车商品（需 token），数量为 1 时删除该行 */
export async function subFromCart(productId: IdLike): Promise<void> {
  await post<null>('/user/shoppingCart/sub', {
    productId: toNumericId(productId),
  });
}

/** 5.3 查看购物车（需 token） */
export async function listCart(): Promise<ICartItem[]> {
  const list = await get<ICartItemVO[]>('/user/shoppingCart/list');
  return (list ?? []).map(mapCartItem);
}

/** 5.4 删除购物车整行（需 token），一次请求删除整行，无需循环调用 sub */
export async function removeCartItem(productId: IdLike): Promise<void> {
  await del<null>(`/user/shoppingCart/${toNumericId(productId)}`);
}

/** 5.5 清空购物车（需 token） */
export async function cleanCart(): Promise<void> {
  await del<null>('/user/shoppingCart/clean');
}
