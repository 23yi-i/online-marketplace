/**
 * 商品模块接口 `/user/product`
 * 见 backend/API.md 第 4 节
 */
import { get } from './request';
import type { IdLike, IPageResult, IProduct, IProductVO } from './types';

export type ProductSort = 'price_asc' | 'price_desc' | 'sales' | string;

export interface IProductQuery {
  categoryId?: IdLike;
  name?: string;
  page?: number;
  pageSize?: number;
  sort?: ProductSort;
}

export interface IProductPage {
  total: number;
  records: IProduct[];
}

/** ProductVO → 前端 IProduct（金额 Number()，id String()） */
export function mapProduct(vo: IProductVO): IProduct {
  return {
    id: vo?.id === undefined || vo?.id === null ? '' : String(vo.id),
    name: vo?.name ?? '',
    price: Number(vo?.price ?? 0),
    categoryId:
      vo?.categoryId === undefined || vo?.categoryId === null
        ? ''
        : String(vo.categoryId),
    imageUrl: vo?.image ?? '',
  };
}

/** 4.1 商品分页查询（免登录接口） */
export async function pageProducts(query: IProductQuery = {}): Promise<IProductPage> {
  const data = await get<IPageResult<IProductVO>>('/user/product/list', {
    categoryId: query.categoryId,
    name: query.name,
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 10,
    sort: query.sort,
  });

  return {
    total: Number(data?.total ?? 0),
    records: (data?.records ?? []).map(mapProduct),
  };
}

/** 4.2 商品详情（免登录接口） */
export async function getProduct(id: IdLike): Promise<IProduct> {
  const vo = await get<IProductVO>(`/user/product/${id}`);
  return mapProduct(vo);
}

/** 4.3 热销商品（免登录接口） */
export async function getHotProducts(limit = 8): Promise<IProduct[]> {
  const list = await get<IProductVO[]>('/user/product/hot', { limit });
  return (list ?? []).map(mapProduct);
}
