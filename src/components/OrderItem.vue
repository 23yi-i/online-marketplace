<script setup lang="ts">
import { ref } from 'vue';
import type { IOrder } from '@/stores/order';

defineProps<{
  order: IOrder;
}>();

const expanded = ref(false);

const toggleExpand = () => {
  expanded.value = !expanded.value;
};
</script>

<template>
  <div class="order-item" :class="{ expanded }">
    <div class="order-header" @click="toggleExpand">
      <div class="order-main">
        <span class="order-no">订单号：{{ order.orderNo }}</span>
        <span class="order-time">{{ order.createTime }}</span>
      </div>
      <div class="order-right">
        <span class="order-total">¥{{ order.totalPrice }}</span>
        <span class="expand-icon" :class="{ rotated: expanded }">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </span>
      </div>
    </div>
    <Transition name="expand">
      <div v-if="expanded" class="order-detail">
        <div class="detail-title">商品明细</div>
        <div class="detail-list">
          <div
            v-for="item in order.items"
            :key="item.id"
            class="detail-item"
          >
            <img
              :src="item.imageUrl"
              :alt="item.name"
              class="detail-image"
            />
            <div class="detail-info">
              <span class="detail-name">{{ item.name }}</span>
              <span class="detail-price">¥{{ item.price }}</span>
            </div>
            <span class="detail-count">x{{ item.count }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style lang="scss" scoped>
.order-item {
  background: #fff;
  border-radius: $radius-lg;
  border: 1px solid $border;
  overflow: hidden;
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: $shadow-md;
  }

  &.expanded {
    box-shadow: $shadow-md;
  }
}

.order-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: $background;
  }
}

.order-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-no {
  font-size: $text-sm;
  font-weight: 600;
  color: $foreground;
}

.order-time {
  font-size: $text-xs;
  color: $muted-foreground;
}

.order-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-total {
  font-size: $text-lg;
  font-weight: 700;
  color: $destructive;
}

.expand-icon {
  color: $muted-foreground;
  display: flex;
  align-items: center;
  transition: transform 0.3s ease;

  &.rotated {
    transform: rotate(180deg);
  }
}

.order-detail {
  padding: 0 20px 20px;
  border-top: 1px solid $border;
}

.detail-title {
  font-size: $text-xs;
  font-weight: 600;
  color: $muted-foreground;
  padding: 12px 0;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  background: $background;
  border-radius: $radius-sm;
}

.detail-image {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
}

.detail-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.detail-name {
  font-size: $text-sm;
  color: $foreground;
}

.detail-price {
  font-size: $text-xs;
  color: $destructive;
  font-weight: 500;
}

.detail-count {
  font-size: $text-sm;
  color: $muted-foreground;
  flex-shrink: 0;
}

// 展开动画
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 500px;
}
</style>
