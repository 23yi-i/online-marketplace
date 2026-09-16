<script setup lang="ts">
import { onMounted } from 'vue';
import { useOrderStore } from '@/stores/order';
import OrderItem from '@/components/OrderItem.vue';

const orderStore = useOrderStore();

onMounted(() => {
  void orderStore.loadOrders();
});
</script>

<template>
  <div class="orders-page">
    <div class="orders-header">
      <h2 class="orders-title">我的订单</h2>
      <span class="orders-count">共 {{ orderStore.orderList.length }} 笔订单</span>
    </div>

    <div v-if="orderStore.loading && orderStore.orderList.length === 0" class="empty-orders">
      <div class="empty-icon">⏳</div>
      <h3 class="empty-title">加载中...</h3>
      <p class="empty-desc">正在获取您的订单</p>
    </div>

    <div v-else-if="orderStore.errorMsg" class="empty-orders">
      <div class="empty-icon">⚠️</div>
      <h3 class="empty-title">订单加载失败</h3>
      <p class="empty-desc">{{ orderStore.errorMsg }}</p>
    </div>

    <div v-else-if="orderStore.orderList.length === 0" class="empty-orders">
      <div class="empty-icon">📦</div>
      <h3 class="empty-title">暂无订单</h3>
      <p class="empty-desc">快去挑选心仪的商品吧~</p>
    </div>

    <div v-else class="orders-list">
      <OrderItem
        v-for="order in orderStore.orderList"
        :key="order.orderNo"
        :order="order"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.orders-page {
  display: flex;
  flex-direction: column;
  gap: $space-5;
}

.orders-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.orders-title {
  font-size: $text-xl;
  font-weight: 700;
  color: $foreground;
  margin: 0;
}

.orders-count {
  font-size: $text-sm;
  color: $muted-foreground;
}

.empty-orders {
  background: #fff;
  border-radius: $radius-lg;
  padding: 80px 20px;
  text-align: center;
  border: 1px solid $border;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-title {
  font-size: $text-lg;
  font-weight: 600;
  color: $foreground;
  margin: 0 0 8px 0;
}

.empty-desc {
  font-size: $text-sm;
  color: $muted-foreground;
  margin: 0;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
