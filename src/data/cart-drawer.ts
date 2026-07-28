// EXPORTS: IProduct, MOCK_PRODUCTS
export interface IProduct {
  id: string
  name: string
  price: number
  categoryId: 'category1' | 'category2'
  imageUrl: string
}

export const MOCK_PRODUCTS: IProduct[] = [
  {
    id: '1',
    name: '无线蓝牙耳机',
    price: 299,
    categoryId: 'category1',
    imageUrl: 'https://picsum.photos/seed/earphone/300/300',
  },
  {
    id: '2',
    name: '智能手表',
    price: 899,
    categoryId: 'category1',
    imageUrl: 'https://picsum.photos/seed/watch/300/300',
  },
  {
    id: '3',
    name: '纯棉毛巾套装',
    price: 49,
    categoryId: 'category2',
    imageUrl: 'https://picsum.photos/seed/towel/300/300',
  },
  {
    id: '4',
    name: '保温杯',
    price: 79,
    categoryId: 'category2',
    imageUrl: 'https://picsum.photos/seed/bottle/300/300',
  },
]