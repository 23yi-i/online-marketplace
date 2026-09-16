<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useCartStore } from '@/stores/cart';
import { useOrderStore } from '@/stores/order';
import { useRouter } from 'vue-router';

const cartStore = useCartStore();
const orderStore = useOrderStore();
const router = useRouter();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const submitting = ref(false);
const errorMsg = ref('');

const handleDelete = async (id: string) => {
  errorMsg.value = '';
  try {
    await cartStore.delCart(id);
  } catch (error) {
    errorMsg.value = (error as Error)?.message || '删除失败，请稍后重试';
  }
};

const handleCheckout = async () => {
  if (cartStore.cartList.length === 0 || submitting.value) return;

  submitting.value = true;
  errorMsg.value = '';
  try {
    // 订单号 / 时间 / 金额均由服务端生成，下单成功后服务端会清空购物车
    await orderStore.createOrder(cartStore.cartList, cartStore.totalPrice);
    await cartStore.loadCart();
    emit('close');
    router.push('/orders');
  } catch (error) {
    errorMsg.value = (error as Error)?.message || '下单失败，请稍后重试';
  } finally {
    submitting.value = false;
  }
};

const handleOverlayClick = (e: MouseEvent) => {
  if ((e.target as HTMLElement).classList.contains('drawer-overlay')) {
    emit('close');
  }
};

onMounted(() => {
  void cartStore.loadCart();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="cartStore.cartList.length >= 0" class="drawer-overlay" @click="handleOverlayClick">
        <div class="drawer-container">
          <div class="drawer-header">
            <h3 class="drawer-title">购物车 ({{ cartStore.totalCount }})</h3>
            <button class="drawer-close" @click="emit('close')">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div class="drawer-body">
            <div v-if="cartStore.cartList.length === 0" class="empty-cart">
              <div class="empty-icon">🛒</div>
              <p>购物车空空如也</p>
            </div>
            <div v-else class="cart-list">
              <div
                v-for="item in cartStore.cartList"
                :key="item.id"
                class="cart-item"
              >
                <img
                  :src="item.imageUrl"
                  :alt="item.name"
                  class="cart-item-image"
                />
                <div class="cart-item-info">
                  <h4 class="cart-item-name">{{ item.name }}</h4>
                  <p class="cart-item-price">¥{{ item.price }}</p>
                </div>
                <div class="cart-item-right">
                  <span class="cart-item-count">x{{ item.count }}</span>
                  <button
                    class="cart-item-delete"
                    @click="handleDelete(item.id)"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="drawer-footer">
            <div class="cart-total">
              <span class="total-label">合计：</span>
              <span class="total-price">¥{{ cartStore.totalPrice }}</span>
            </div>
            <p v-if="errorMsg" class="drawer-error">{{ errorMsg }}</p>
            <button
              class="btn btn-primary btn-block btn-lg"
              :disabled="cartStore.cartList.length === 0 || submitting"
              @click="handleCheckout"
            >
              {{ submitting ? '提交中...' : '结算下单' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
.drawer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  backdrop-filter: blur(1px);
}

.drawer-container {
  position: absolute;
  top: 0;
  right: 0;
  width: 380px;
  max-width: 90vw;
  height: 100%;
  background: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid $border;
  flex-shrink: 0;
}

.drawer-title {
  font-size: $text-base;
  font-weight: 600;
  color: $foreground;
  margin: 0;
}

.drawer-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-md;
  color: $muted-foreground;
  transition: all 0.2s;

  &:hover {
    background: $accent;
    color: $foreground;
  }
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: $muted-foreground;

  .empty-icon {
    font-size: 48px;
    margin-bottom: 12px;
    opacity: 0.6;
  }

  p {
    font-size: $text-sm;
    margin: 0;
  }
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cart-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: $background;
  border-radius: $radius-md;
  align-items: center;
}

.cart-item-image {
  width: 60px;
  height: 60px;
  border-radius: $radius-sm;
  object-fit: cover;
  flex-shrink: 0;
}

.cart-item-info {
  flex: 1;
  min-width: 0;
}

.cart-item-name {
  font-size: $text-sm;
  font-weight: 500;
  color: $foreground;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cart-item-price {
  font-size: $text-sm;
  color: $destructive;
  font-weight: 600;
  margin: 0;
}

.cart-item-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex-shrink: 0;
}

.cart-item-count {
  font-size: $text-xs;
  color: $muted-foreground;
}

.cart-item-delete {
  font-size: $text-xs;
  color: $destructive;
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
  transition: background 0.2s;

  &:hover {
    background: rgba(239, 68, 68, 0.1);
  }
}

.drawer-footer {
  padding: 16px 20px;
  border-top: 1px solid $border;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cart-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.total-label {
  font-size: $text-sm;
  color: $muted-foreground;
}

.total-price {
  font-size: $text-2xl;
  font-weight: 700;
  color: $destructive;
}

.drawer-error {
  margin: 0;
  padding: 8px 10px;
  border-radius: $radius-md;
  background: #fee2e2;
  color: #991b1b;
  font-size: $text-xs;
  text-align: center;
}

// 抽屉过渡动画
.drawer-enter-active,
.drawer-leave-active {
  transition: all 0.3s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;

  .drawer-container {
    transform: translateX(100%);
  }
}
</style>
