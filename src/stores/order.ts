import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import * as orderApi from '@/api/order';
import type { ICartItem, IOrder, IOrderPaymentVO } from '@/api/types';
import { useUserStore } from './user';

export type { ICartItem, IOrder };

export const useOrderStore = defineStore('order', () => {
  /** 历史订单列表，服务端为准（不再本地持久化） */
  const orderList = ref<IOrder[]>([]);
  const loading = ref(false);
  const errorMsg = ref('');
  let loadRequest = 0;

  /** 累计消费金额 */
  const totalSpent = computed(() => {
    const total = orderList.value.reduce(
      (sum, order) => sum + (Number(order.totalPrice) || 0),
      0
    );
    return Number(total.toFixed(2));
  });

  /** 拉取历史订单；未登录时直接清空本地列表（不发请求） */
  const loadOrders = async (
    query: orderApi.IOrderQuery = {}
  ): Promise<void> => {
    const request = ++loadRequest;
    const userStore = useUserStore();
    if (!userStore.isLogin) {
      orderList.value = [];
      errorMsg.value = '';
      loading.value = false;
      return;
    }

    loading.value = true;
    errorMsg.value = '';
    try {
      const page = await orderApi.pageOrders({
        page: query.page ?? 1,
        pageSize: query.pageSize ?? 20,
        status: query.status,
      });
      if (request === loadRequest) orderList.value = page.records;
    } catch (error) {
      if (request === loadRequest) {
        errorMsg.value = (error as Error | undefined)?.message || '订单加载失败';
      }
    } finally {
      if (request === loadRequest) loading.value = false;
    }
  };

  /**
   * 提交订单：订单号 / 时间 / 金额全部由服务端生成，提交成功后刷新历史订单。
   * `items` / `totalPrice` 仅作为服务端响应缺失时的兜底展示数据。
   */
  const createOrder = async (
    items: ICartItem[],
    totalPrice: number
  ): Promise<IOrder> => {
    const submitted = await orderApi.submitOrder();
    const order: IOrder = {
      ...submitted,
      totalPrice:
        submitted.totalPrice > 0
          ? submitted.totalPrice
          : Number((Number(totalPrice) || 0).toFixed(2)),
      items: submitted.items.length > 0 ? submitted.items : [...items],
    };
    await loadOrders();
    return order;
  };

  /** 支付订单（模拟），成功后刷新列表状态 */
  const payOrder = async (orderNo: string): Promise<IOrderPaymentVO> => {
    const result = await orderApi.payOrder(orderNo);
    await loadOrders();
    return result;
  };

  /** 取消订单（仅待付款 / 待发货可取消），成功后刷新列表 */
  const cancelOrder = async (id: string): Promise<void> => {
    await orderApi.cancelOrder(id);
    await loadOrders();
  };

  /** 确认收货（仅待收货可确认），成功后刷新列表 */
  const confirmOrder = async (id: string): Promise<void> => {
    await orderApi.confirmOrder(id);
    await loadOrders();
  };

  /** 再来一单：把该订单的商品重新加入购物车 */
  const repeatOrder = async (id: string): Promise<void> => {
    await orderApi.repeatOrder(id);
  };

  return {
    orderList,
    loading,
    errorMsg,
    totalSpent,
    loadOrders,
    createOrder,
    payOrder,
    cancelOrder,
    confirmOrder,
    repeatOrder,
  };
});
