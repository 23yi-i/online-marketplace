export interface IProduct {
  id: string;
  name: string;
  price: number;
  categoryId: 'category1' | 'category2';
  imageUrl: string;
}

export const CATEGORIES = [
  { id: 'category1', name: '数码产品' },
  { id: 'category2', name: '日用百货' },
] as const;

export const MOCK_PRODUCTS: IProduct[] = [
  {
    id: '1',
    name: '无线蓝牙耳机',
    price: 299,
    categoryId: 'category1',
    imageUrl:
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop',
  },
  {
    id: '2',
    name: '智能手表',
    price: 899,
    categoryId: 'category1',
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
  },
  {
    id: '3',
    name: '纯棉毛巾套装',
    price: 49,
    categoryId: 'category2',
    imageUrl:
      'https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?w=400&h=400&fit=crop',
  },
  {
    id: '4',
    name: '保温杯',
    price: 79,
    categoryId: 'category2',
    imageUrl:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop',
  },
];
