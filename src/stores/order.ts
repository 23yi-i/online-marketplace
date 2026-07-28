import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ICartItem } from './cart';

export interface IOrder {
  orderNo: string;
  createTime: string;
  totalPrice: number;
  items: ICartItem[];
}

const generateOrderNo = () => {
  const now = new Date();
  const timestamp = now.getTime().toString().slice(-8);
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `ORD${timestamp}${random}`;
};

const formatDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
};

export const useOrderStore = defineStore(
  'order',
  () => {
    const orderList = ref<IOrder[]>([]);

    const createOrder = (items: ICartItem[], totalPrice: number) => {
      const order: IOrder = {
        orderNo: generateOrderNo(),
        createTime: formatDate(new Date()),
        totalPrice: Number(totalPrice.toFixed(2)),
        items: [...items],
      };
      orderList.value.unshift(order);
      return order;
    };

    return {
      orderList,
      createOrder,
    };
  },
  {
    persist: {
      key: 'vue-shop-order',
      storage: localStorage,
    },
  }
);
