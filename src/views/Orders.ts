import { defineComponent, computed, onMounted, onUnmounted } from 'vue/dist/vue.esm-bundler.js';
import { useOrderStore } from '@/stores/order';
import OrderItem from '@/components/OrderItem.ts';
import { useRouter } from 'vue-router';
import './Orders.scss';

export default defineComponent({
  name: 'OrdersView',
  components: { OrderItem },
  setup() {
    const orderStore = useOrderStore();
    const router = useRouter();

    const sortedOrders = computed(() =>
      [...orderStore.orderList].sort((a, b) =>
        new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
      )
    );

    const goShopping = () => router.push('/products');
    const refreshOrders = () => { void orderStore.loadOrders(); };
    let refreshTimer: ReturnType<typeof setInterval>;

    onMounted(() => {
      refreshOrders();
      refreshTimer = setInterval(() => {
        if (!orderStore.loading && sortedOrders.value.some(order => order.status === 1 || order.status === 2)) {
          refreshOrders();
        }
      }, 10000);
    });
    onUnmounted(() => clearInterval(refreshTimer));

    return { sortedOrders, goShopping, orderStore, refreshOrders };
  },
  template: `
    <div class="orders-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">我的订单</h1>
          <p class="page-subtitle">共 {{ orderStore.orderList.length }} 笔订单，累计消费 ¥{{ orderStore.totalSpent }}</p>
        </div>
        <div>
          <button class="btn" :disabled="orderStore.loading" @click="refreshOrders">刷新订单</button>
          <button class="btn btn-primary" @click="goShopping">继续购物</button>
        </div>
      </div>

      <div v-if="orderStore.loading && sortedOrders.length === 0" class="empty-orders">
        <div class="empty-icon">⏳</div>
        <h2>加载中...</h2>
        <p>正在获取您的订单</p>
      </div>

      <div v-else-if="orderStore.errorMsg" class="empty-orders">
        <div class="empty-icon">⚠️</div>
        <h2>订单加载失败</h2>
        <p>{{ orderStore.errorMsg }}</p>
      </div>

      <div v-else-if="sortedOrders.length === 0" class="empty-orders">
        <div class="empty-icon">📦</div>
        <h2>暂无订单</h2>
        <p>快去挑选心仪的商品吧</p>
        <button class="btn btn-primary btn-lg" @click="goShopping">去购物</button>
      </div>

      <div v-else class="orders-list">
        <OrderItem v-for="order in sortedOrders" :key="order.orderNo" :order="order" />
      </div>
    </div>
  `,
});
