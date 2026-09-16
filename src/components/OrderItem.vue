<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { useOrderStore } from '@/stores/order';
import type { IOrder } from '@/stores/order';

const props = defineProps<{
  order: IOrder;
}>();

const orderStore = useOrderStore();

const expanded = ref(false);
const pending = ref(false);
const feedback = ref('');
const feedbackType = ref<'success' | 'error'>('success');
let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

/** 订单状态码 → 中文（后端 statusText 缺失时的兜底） */
const STATUS_TEXT: Record<number, string> = {
  1: '待付款',
  2: '待发货',
  3: '待收货',
  4: '已完成',
  5: '已取消',
};

const showFeedback = (message: string, type: 'success' | 'error') => {
  feedback.value = message;
  feedbackType.value = type;
  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    feedback.value = '';
  }, 2000);
};

const toggleExpand = () => {
  expanded.value = !expanded.value;
};

/* ---------------- 按订单状态决定可执行的操作 ---------------- */

/** 1 待付款：可支付 */
const canPay = computed(() => props.order.status === 1);
/** 1 待付款 / 2 待发货：可取消 */
const canCancel = computed(
  () => props.order.status === 1 || props.order.status === 2
);
/** 3 待收货：可确认收货 */
const canConfirm = computed(() => props.order.status === 3);
/** 4 已完成 / 5 已取消：可再来一单 */
const canRepeat = computed(
  () => props.order.status === 4 || props.order.status === 5
);
const hasActions = computed(
  () => canPay.value || canCancel.value || canConfirm.value || canRepeat.value
);

const statusClass = computed(() => {
  switch (props.order.status) {
    case 1:
      return 'status-pending';
    case 2:
    case 3:
      return 'status-processing';
    case 4:
      return 'status-done';
    default:
      return 'status-cancelled';
  }
});

const statusLabel = computed(
  () => props.order.statusText || STATUS_TEXT[props.order.status] || '未知状态'
);

/** 统一处理：防重复点击 + 成功/失败提示 */
const run = async (action: () => Promise<void>, okMessage: string) => {
  if (pending.value) return;
  pending.value = true;
  try {
    await action();
    showFeedback(okMessage, 'success');
  } catch (error) {
    showFeedback((error as Error)?.message || '操作失败', 'error');
  } finally {
    pending.value = false;
  }
};

const handlePay = () =>
  run(async () => {
    await orderStore.payOrder(props.order.orderNo);
  }, '支付成功，等待发货');

const handleCancel = () =>
  run(async () => {
    await orderStore.cancelOrder(props.order.id);
  }, '订单已取消');

const handleConfirm = () =>
  run(async () => {
    await orderStore.confirmOrder(props.order.id);
  }, '已确认收货');

const handleRepeat = () =>
  run(async () => {
    await orderStore.repeatOrder(props.order.id);
  }, '已重新加入购物车');

onUnmounted(() => {
  if (feedbackTimer) clearTimeout(feedbackTimer);
});
</script>

<template>
  <div class="order-item" :class="{ expanded }">
    <div class="order-header" @click="toggleExpand">
      <div class="order-main">
        <div class="order-title-row">
          <span class="order-no">订单号：{{ order.orderNo }}</span>
          <span class="order-status" :class="statusClass">{{
            statusLabel
          }}</span>
        </div>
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
    <div v-if="hasActions || feedback" class="order-actions" @click.stop>
      <span v-if="feedback" class="action-feedback" :class="feedbackType">{{
        feedback
      }}</span>
      <button
        v-if="canPay"
        class="order-action-btn primary"
        :disabled="pending"
        @click.stop="handlePay"
      >
        去支付
      </button>
      <button
        v-if="canConfirm"
        class="order-action-btn primary"
        :disabled="pending"
        @click.stop="handleConfirm"
      >
        确认收货
      </button>
      <button
        v-if="canRepeat"
        class="order-action-btn outline"
        :disabled="pending"
        @click.stop="handleRepeat"
      >
        再来一单
      </button>
      <button
        v-if="canCancel"
        class="order-action-btn outline"
        :disabled="pending"
        @click.stop="handleCancel"
      >
        取消订单
      </button>
    </div>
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

.order-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.order-no {
  font-size: $text-sm;
  font-weight: 600;
  color: $foreground;
}

/* 订单状态徽标 */
.order-status {
  font-size: $text-xs;
  font-weight: 600;
  line-height: 1.5;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.status-pending {
  color: #b45309;
  background: #fef3c7;
}

.status-processing {
  color: #1d4ed8;
  background: #dbeafe;
}

.status-done {
  color: #15803d;
  background: #dcfce7;
}

.status-cancelled {
  color: #6b7280;
  background: #f3f4f6;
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

/* 订单操作区 */
.order-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid $border;
  background: $background;
}

.action-feedback {
  margin-right: auto;
  font-size: $text-xs;

  &.success {
    color: $success;
  }

  &.error {
    color: $destructive;
  }
}

/* 操作按钮：样式自带，不依赖其他组件的全局 .btn */
.order-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  font-size: $text-xs;
  font-weight: 500;
  font-family: inherit;
  border-radius: $radius-md;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &.primary {
    background: $primary;
    color: $primary-foreground;

    &:hover:not(:disabled) {
      background: $primary-hover;
    }
  }

  &.outline {
    background: #fff;
    color: $foreground;
    border-color: $border;

    &:hover:not(:disabled) {
      background: $background;
      border-color: $muted-foreground;
    }
  }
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
