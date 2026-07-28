import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { IProduct } from '@/mock/products';

export interface ICartItem extends IProduct {
  count: number;
}

export const useCartStore = defineStore(
  'cart',
  () => {
    const cartList = ref<ICartItem[]>([]);

    const totalCount = computed(() => {
      return cartList.value.reduce((sum, item) => sum + item.count, 0);
    });

    const totalPrice = computed(() => {
      const total = cartList.value.reduce(
        (sum, item) => sum + item.price * item.count,
        0
      );
      return Number(total.toFixed(2));
    });

    const addCart = (goods: IProduct) => {
      const existing = cartList.value.find((item) => item.id === goods.id);
      if (existing) {
        existing.count += 1;
      } else {
        cartList.value.push({ ...goods, count: 1 });
      }
    };

    const delCart = (id: string) => {
      const index = cartList.value.findIndex((item) => item.id === id);
      if (index > -1) {
        cartList.value.splice(index, 1);
      }
    };

    const clearCart = () => {
      cartList.value = [];
    };

    return {
      cartList,
      totalCount,
      totalPrice,
      addCart,
      delCart,
      clearCart,
    };
  },
  {
    persist: {
      key: 'vue-shop-cart',
      storage: localStorage,
    },
  }
);
