import { defineComponent, ref, computed } from 'vue/dist/vue.esm-bundler.js';
import { useRoute, useRouter } from 'vue-router';
import { MOCK_PRODUCTS, CATEGORIES, type IProduct } from '@/mock/products';
import GoodsCard from '@/components/GoodsCard.ts';
import CartDrawer from '@/components/CartDrawer.ts';
import { useCartStore } from '@/stores/cart';
import './Products.scss';

export default defineComponent({
  name: 'ProductsView',
  components: { GoodsCard, CartDrawer },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const cartStore = useCartStore();
    const showCart = ref(false);
    const keyword = ref('');

    const categories = [
      { key: 'all', name: '全部商品', icon: '🏪' },
      { key: 'category1', name: '数码产品', icon: '📱' },
      { key: 'category2', name: '日用百货', icon: '🏠' },
    ];

    const activeCategory = computed(() => {
      const cat = route.query.category as string;
      return cat || 'all';
    });

    const filteredProducts = computed(() => {
      let list: IProduct[] = MOCK_PRODUCTS;
      if (activeCategory.value !== 'all') {
        list = list.filter(p => p.categoryId === activeCategory.value);
      }
      if (keyword.value.trim()) {
        const kw = keyword.value.trim().toLowerCase();
        list = list.filter(p => p.name.toLowerCase().includes(kw));
      }
      return list;
    });

    const handleCategoryClick = (key: string) => {
      if (key === 'all') {
        router.push({ path: '/products' });
      } else {
        router.push({ path: '/products', query: { category: key } });
      }
    };

    const openCart = () => { showCart.value = true; };
    const closeCart = () => { showCart.value = false; };

    return {
      categories,
      activeCategory,
      filteredProducts,
      keyword,
      handleCategoryClick,
      showCart,
      openCart,
      closeCart,
      cartStore,
    };
  },
  template: `
    <div class="products-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">全部商品</h1>
          <p class="page-subtitle">精选好物，品质生活</p>
        </div>
        <div class="header-actions">
          <div class="search-box">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input v-model="keyword" type="text" class="search-input" placeholder="搜索商品..." />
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
      </div>

      <div class="category-bar">
        <button
          v-for="cat in categories"
          :key="cat.key"
          class="category-btn"
          :class="{ active: activeCategory === cat.key }"
          @click="handleCategoryClick(cat.key)"
        >
          <span class="cat-icon">{{ cat.icon }}</span>
          <span>{{ cat.name }}</span>
        </button>
      </div>

      <div v-if="filteredProducts.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>暂无相关商品</p>
      </div>

      <div v-else class="products-grid">
        <GoodsCard v-for="product in filteredProducts" :key="product.id" :goods="product" />
      </div>

      <CartDrawer v-if="showCart" @close="closeCart" />
    </div>
  `,
});
