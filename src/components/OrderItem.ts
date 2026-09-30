import { defineComponent, ref } from 'vue/dist/vue.esm-bundler.js';
import type { IOrder } from '@/stores/order';
import './OrderItem.scss';

export default defineComponent({
  name: 'OrderItem',
  props: {
    order: { type: Object as () => IOrder, required: true },
  },
  setup() {
    const expanded = ref(false);
    const toggleExpand = () => { expanded.value = !expanded.value; };
    return { expanded, toggleExpand };
  },
  template: `
    <div class="order-item" :class="{ expanded }">
      <div class="order-header" @click="toggleExpand">
        <div class="order-main">
          <span class="order-no">订单号：{{ order.orderNo }}</span>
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
    </div>
  `,
});
