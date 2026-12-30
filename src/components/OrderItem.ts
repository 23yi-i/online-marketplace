import { defineComponent, computed, onUnmounted, ref } from 'vue/dist/vue.esm-bundler.js';
import { useOrderStore } from '@/stores/order';
import type { IOrder } from '@/stores/order';
import './OrderItem.scss';

/** 订单状态码 → 中文（后端 statusText 缺失时的兜底） */
const STATUS_TEXT: Record<number, string> = {
  1: '待付款',
  2: '待发货',
  3: '待收货',
  4: '已完成',
  5: '已取消',
};

export default defineComponent({
  name: 'OrderItem',
  props: {
    order: { type: Object as () => IOrder, required: true },
  },
  setup(props) {
    const orderStore = useOrderStore();
    const expanded = ref(false);
    const pending = ref(false);
    const feedback = ref('');
    const feedbackType = ref<'success' | 'error'>('success');
    let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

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

    return {
      expanded,
      pending,
      feedback,
      feedbackType,
      toggleExpand,
      canPay,
      canCancel,
      canConfirm,
      canRepeat,
      hasActions,
      statusClass,
      statusLabel,
      handlePay,
      handleCancel,
      handleConfirm,
      handleRepeat,
    };
  },
  template: `
    <div class="order-item" :class="{ expanded }">
      <div class="order-header" @click="toggleExpand">
        <div class="order-main">
          <div class="order-title-row">
            <span class="order-no">订单号：{{ order.orderNo }}</span>
            <span class="order-status" :class="statusClass">{{ statusLabel }}</span>
          </div>
          <span class="order-time">{{ order.createTime }}</span>
        </div>
        <div class="order-right">
          <span class="order-total">¥{{ order.totalPrice }}</span>
          <span class="expand-icon" :class="{ rotated: expanded }">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </span>
        </div>
      </div>
      <Transition name="expand">
        <div v-if="expanded" class="order-detail">
          <div class="detail-title">商品明细</div>
          <div class="detail-list">
            <div v-for="item in order.items" :key="item.id" class="detail-item">
              <img :src="item.imageUrl" :alt="item.name" class="detail-image" />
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
        <span v-if="feedback" class="action-feedback" :class="feedbackType">{{ feedback }}</span>
        <button
          v-if="canPay"
          class="order-action-btn primary"
          :disabled="pending"
          @click.stop="handlePay"
        >去支付</button>
        <button
          v-if="canConfirm"
          class="order-action-btn primary"
          :disabled="pending"
          @click.stop="handleConfirm"
        >确认收货</button>
        <button
          v-if="canRepeat"
          class="order-action-btn outline"
          :disabled="pending"
          @click.stop="handleRepeat"
        >再来一单</button>
        <button
          v-if="canCancel"
          class="order-action-btn outline"
          :disabled="pending"
          @click.stop="handleCancel"
        >取消订单</button>
      </div>
    </div>
  `,
});
