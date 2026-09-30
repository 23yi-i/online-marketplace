import { defineComponent } from 'vue/dist/vue.esm-bundler.js';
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

    const handleDelete = (id: string) => cartStore.delCart(id);

    const handleCheckout = () => {
      if (cartStore.cartList.length === 0) return;
      orderStore.createOrder(cartStore.cartList, cartStore.totalPrice);
      cartStore.clearCart();
      emit('close');
      router.push('/orders');
    };

    const handleOverlayClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).classList.contains('drawer-overlay')) {
        emit('close');
      }
    };

    return { cartStore, handleDelete, handleCheckout, handleOverlayClick };
  },
  template: `
    <Teleport to="body">
      <Transition name="drawer">
        <div class="drawer-overlay" @click="handleOverlayClick">
          <div class="drawer-container">
            <div class="drawer-header">
              <h3 class="drawer-title">购物车 ({{ cartStore.totalCount }})</h3>
              <button class="drawer-close" @click="$emit('close')">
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
                    <span class="cart-item-count">x{{ item.count }}</span>
                    <button class="cart-item-delete" @click="handleDelete(item.id)">删除</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="drawer-footer">
              <div class="cart-total">
                <span class="total-label">合计：</span>
                <span class="total-price">¥{{ cartStore.totalPrice }}</span>
              </div>
              <button class="btn btn-primary btn-block btn-lg" :disabled="cartStore.cartList.length === 0" @click="handleCheckout">
                结算下单
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  `,
});
