import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import * as cartApi from '@/api/cart';
import type { ICartItem, IProduct } from '@/api/types';
import { useUserStore } from './user';

export type { ICartItem, IProduct };

export const useCartStore = defineStore('cart', () => {
  /** 购物车列表，服务端为准（不再本地持久化） */
  const cartList = ref<ICartItem[]>([]);
  const loading = ref(false);
  const errorMsg = ref('');

  const totalCount = computed(() => {
    return cartList.value.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
  });

  const totalPrice = computed(() => {
    const total = cartList.value.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.count) || 0),
      0
    );
    return Number(total.toFixed(2));
  });

  /** 拉取服务端购物车；未登录时直接清空本地列表（不发请求） */
  const loadCart = async (): Promise<void> => {
    const userStore = useUserStore();
    if (!userStore.isLogin) {
      cartList.value = [];
      errorMsg.value = '';
      return;
    }

    loading.value = true;
    errorMsg.value = '';
    try {
      cartList.value = await cartApi.listCart();
    } catch (error) {
      errorMsg.value = (error as Error | undefined)?.message || '购物车加载失败';
    } finally {
      loading.value = false;
    }
  };

  /** 加入购物车（数量累加），随后以服务端数据刷新列表 */
  const addCart = async (goods: IProduct, number = 1): Promise<void> => {
    await cartApi.addToCart(goods.id, number);
    await loadCart();
  };

  const decrementCart = async (id: string): Promise<void> => {
    await cartApi.subFromCart(id);
    await loadCart();
  };

  /**
   * 删除购物车中的某个商品（整行删除）。
   * 后端提供 `DELETE /user/shoppingCart/{productId}`，一次请求即可删除整行。
   */
  const delCart = async (id: string): Promise<void> => {
    try {
      await cartApi.removeCartItem(id);
      cartList.value = cartList.value.filter((item) => item.id !== id);
    } finally {
      await loadCart();
    }
  };

  /** 清空购物车（服务端 + 本地） */
  const clearCart = async (): Promise<void> => {
    await cartApi.cleanCart();
    cartList.value = [];
  };

  return {
    cartList,
    loading,
    errorMsg,
    totalCount,
    totalPrice,
    loadCart,
    addCart,
    decrementCart,
    delCart,
    clearCart,
  };
});
