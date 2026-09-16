/**
 * 分类模块接口 `/user/category`
 * 见 backend/API.md 第 3 节
 */
import { get } from './request';
import type { ICategory, ICategoryVO } from './types';

/** CategoryVO → 前端 ICategory */
export function mapCategory(vo: ICategoryVO): ICategory {
  return {
    id: vo?.id === undefined || vo?.id === null ? '' : String(vo.id),
    name: vo?.name ?? '',
    sort: Number(vo?.sort ?? 0),
    status: Number(vo?.status ?? 1),
    productCount: Number(vo?.productCount ?? 0),
  };
}

/** 3.1 分类列表（免登录接口） */
export async function listCategories(): Promise<ICategory[]> {
  const list = await get<ICategoryVO[]>('/user/category/list');
  return (list ?? []).map(mapCategory);
}
