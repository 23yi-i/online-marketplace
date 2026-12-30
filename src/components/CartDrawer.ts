import { defineComponent, onMounted, ref } from 'vue/dist/vue.esm-bundler.js';
import { useCartStore } from '@/stores/cart';
import { useOrderStore } from '@/stores/order';
import { useRouter } from 'vue-router';
import './CartDrawer.scss';

export default defineComponent({
  name: 'CartDrawer',
  emits: ['close'],
  setup(_props, { emit }) {
    const cartStore = useCartStore();
    const orderStore = useOrderStore();
    const router = useRouter();

    const submitting = ref(false);
    const updating = ref(false);
    const errorMsg = ref('');

    const updateCart = async (action: () => Promise<void>) => {
      if (updating.value || submitting.value) return;
      updating.value = true;
      errorMsg.value = '';
      try {
        await action();
      } catch (error) {
        errorMsg.value = (error as Error)?.message || '购物车更新失败，请稍后重试';
      } finally {
        updating.value = false;
      }
    };

    const handleCheckout = async () => {
      if (cartStore.cartList.length === 0 || submitting.value || updating.value) return;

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

    return {
      cartStore,
      submitting,
      updating,
      errorMsg,
      updateCart,
      handleCheckout,
      handleOverlayClick,
    };
  },
  template: `
    <Teleport to="body">
      <Transition name="drawer">
        <div class="drawer-overlay" @click="handleOverlayClick">
          <div class="drawer-container">
            <div class="drawer-header">
              <h3 class="drawer-title">购物车 ({{ cartStore.totalCount }})</h3>
              <button class="drawer-close" aria-label="关闭购物车" @click="$emit('close')">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div class="drawer-body">
              <div v-if="cartStore.cartList.length === 0" class="empty-cart">
                <div class="empty-icon">🛒</div>
                <p>购物车空空如也</p>
              </div>
              <div v-else class="cart-list">
                <div v-for="item in cartStore.cartList" :key="item.id" class="cart-item">
                  <img :src="item.imageUrl" :alt="item.name" class="cart-item-image" />
                  <div class="cart-item-info">
                    <h4 class="cart-item-name">{{ item.name }}</h4>
                    <p class="cart-item-price">¥{{ item.price }}</p>
                  </div>
                  <div class="cart-item-right">
                    <div class="cart-quantity">
                      <button type="button" :aria-label="'减少' + item.name + '数量'" :disabled="updating || submitting" @click="updateCart(() => cartStore.decrementCart(item.id))">−</button>
                      <span class="cart-item-count">{{ item.count }}</span>
                      <button type="button" :aria-label="'增加' + item.name + '数量'" :disabled="updating || submitting" @click="updateCart(() => cartStore.addCart(item))">+</button>
                    </div>
                    <button class="cart-item-delete" :disabled="updating || submitting" @click="updateCart(() => cartStore.delCart(item.id))">删除</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="drawer-footer">
              <div class="cart-total">
                <span class="total-label">合计：</span>
                <span class="total-price">¥{{ cartStore.totalPrice }}</span>
              </div>
              <p v-if="errorMsg || cartStore.errorMsg" role="alert" class="drawer-error">{{ errorMsg || cartStore.errorMsg }}</p>
              <button v-if="cartStore.cartList.length" class="btn" :disabled="updating || submitting" @click="updateCart(() => cartStore.clearCart())">清空购物车</button>
              <button class="btn btn-primary btn-block btn-lg" :disabled="cartStore.cartList.length === 0 || submitting || updating" @click="handleCheckout">
                {{ submitting ? '提交中...' : '结算下单' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  `,
});
