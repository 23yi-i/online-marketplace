import { defineComponent, computed, ref } from 'vue/dist/vue.esm-bundler.js';
import { MOCK_PRODUCTS, type IProduct } from '@/mock/products';
import GoodsCard from '@/components/GoodsCard.ts';
import CartDrawer from '@/components/CartDrawer.ts';
import { useCartStore } from '@/stores/cart';
import './Category.scss';

export default defineComponent({
  name: 'Category1View',
  components: { GoodsCard, CartDrawer },
  setup() {
    const cartStore = useCartStore();
    const showCart = ref(false);
    const categoryId = 'category1';

    const products = computed(() =>
      MOCK_PRODUCTS.filter(p => p.categoryId === categoryId)
    );

    const openCart = () => { showCart.value = true; };
    const closeCart = () => { showCart.value = false; };

    return { products, showCart, openCart, closeCart, cartStore };
  },
  template: `
    <div class="category-page">
      <div class="category-banner digital">
        <div class="banner-content">
          <h1 class="banner-title">📱 数码专区</h1>
          <p class="banner-desc">前沿科技，智能生活，让科技触手可及</p>
        </div>
        <button class="cart-btn" @click="openCart">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <span v-if="cartStore.totalCount > 0" class="cart-badge">{{ cartStore.totalCount }}</span>
        </button>
      </div>

      <div class="products-grid">
        <GoodsCard v-for="product in products" :key="product.id" :goods="product" />
      </div>

      <CartDrawer v-if="showCart" @close="closeCart" />
    </div>
  `,
});
