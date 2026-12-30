import { defineComponent, computed, onMounted, onUnmounted, ref, watch } from 'vue/dist/vue.esm-bundler.js';
import { useRoute, useRouter } from 'vue-router';
import { listCategories } from '@/api/category';
import { pageProducts } from '@/api/product';
import type { ICategory, IProduct } from '@/api/types';
import GoodsCard from '@/components/GoodsCard.ts';
import CartDrawer from '@/components/CartDrawer.ts';
import { useCartStore } from '@/stores/cart';
import './Category.scss';
import './Products.scss';

interface ICategoryTab {
  key: string;
  name: string;
  icon: string;
}

/** 分类图标：后端分类 id → 图标（保持原有视觉） */
const CATEGORY_ICONS: Record<string, string> = {
  '1': '📱',
  '2': '🏠',
};

const CATEGORY_BANNERS = {
  category1: { theme: 'digital', title: '📱 数码专区', subtitle: '前沿科技，智能生活，让科技触手可及' },
  category2: { theme: 'home', title: '🏠 日用百货', subtitle: '品质生活，从每一件好物开始' },
};

export default defineComponent({
  name: 'ProductsView',
  components: { GoodsCard, CartDrawer },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const cartStore = useCartStore();
    const showCart = ref(false);
    const keyword = ref('');
    const searchTerm = ref('');
    const pageNumber = ref(1);
    const pageSize = ref(12);
    const sort = ref('');
    const total = ref(0);
    const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)));
    const categories = ref<ICategoryTab[]>([
      { key: 'all', name: '全部商品', icon: '🏪' },
    ]);
    const products = ref<IProduct[]>([]);
    const loading = ref(false);
    const errorMsg = ref('');
    let keywordTimer: ReturnType<typeof setTimeout> | null = null;
    let requestId = 0;

    const activeCategory = computed(() => {
      const cat = route.query.category as string;
      return cat || (route.meta.catalogCategory as string | undefined) || 'all';
    });
    const banner = computed(() =>
      CATEGORY_BANNERS[route.meta.catalogCategory as keyof typeof CATEGORY_BANNERS]
    );

    const loadCategories = async () => {
      try {
        const list = await listCategories();
        categories.value = [
          { key: 'all', name: '全部商品', icon: '🏪' },
          ...list.map((cat: ICategory) => ({
            key: `category${cat.id}`,
            name: cat.name,
            icon: CATEGORY_ICONS[String(cat.id)] || '🛍️',
          })),
        ];
      } catch {
        // 分类接口失败时保留「全部商品」标签，商品列表仍可浏览
      }
    };

    const loadProducts = async () => {
      const currentRequest = ++requestId;
      loading.value = true;
      errorMsg.value = '';
      try {
        const page = await pageProducts({
          categoryId:
            activeCategory.value === 'all'
              ? undefined
              : activeCategory.value.replace('category', ''),
          name: searchTerm.value || undefined,
          page: pageNumber.value,
          pageSize: pageSize.value,
          sort: sort.value || undefined,
        });
        if (currentRequest !== requestId) return;
        total.value = page.total;
        if (pageNumber.value > pageCount.value) {
          pageNumber.value = pageCount.value;
          return;
        }
        products.value = page.records;
      } catch (error) {
        if (currentRequest !== requestId) return;
        products.value = [];
        errorMsg.value = (error as Error)?.message || '商品加载失败';
      } finally {
        if (currentRequest === requestId) loading.value = false;
      }
    };

    watch([activeCategory, searchTerm, sort, pageSize], () => {
      if (pageNumber.value === 1) void loadProducts();
      else pageNumber.value = 1;
    });
    watch(pageNumber, () => { void loadProducts(); });

    // 输入搜索关键词时做 300ms 防抖，避免每个字符都请求后端
    watch(keyword, () => {
      if (keywordTimer) clearTimeout(keywordTimer);
      keywordTimer = setTimeout(() => {
        searchTerm.value = keyword.value.trim();
      }, 300);
    });
    onUnmounted(() => {
      if (keywordTimer) clearTimeout(keywordTimer);
      requestId++;
    });

    const handleCategoryClick = (key: string) => {
      if (key === 'all') {
        router.push({ path: '/products' });
      } else {
        router.push({ path: '/products', query: { category: key } });
      }
    };

    const openCart = () => {
      showCart.value = true;
    };
    const closeCart = () => { showCart.value = false; };

    onMounted(() => {
      void loadCategories();
      void loadProducts();
      void cartStore.loadCart();
    });

    return {
      categories,
      activeCategory,
      banner,
      products,
      keyword,
      sort,
      total,
      pageNumber,
      pageSize,
      pageCount,
      loadProducts,
      loading,
      errorMsg,
      handleCategoryClick,
      showCart,
      openCart,
      closeCart,
      cartStore,
    };
  },
  template: `
    <div class="products-page">
      <div class="page-header" :class="banner && ['category-banner', banner.theme]">
        <div>
          <h1 :class="banner ? 'banner-title' : 'page-title'">{{ banner?.title || '全部商品' }}</h1>
          <p :class="banner ? 'banner-desc' : 'page-subtitle'">{{ banner?.subtitle || '精选好物，品质生活' }}</p>
        </div>
        <div class="header-actions">
          <div class="search-box">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input v-model="keyword" type="search" class="search-input" aria-label="搜索商品" placeholder="搜索商品..." />
          </div>
          <button class="cart-btn" aria-label="打开购物车" @click="openCart">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <span v-if="cartStore.totalCount > 0" class="cart-badge">{{ cartStore.totalCount }}</span>
          </button>
        </div>
      </div>

      <div class="catalog-controls">
        <label>排序
          <select v-model="sort">
            <option value="">默认</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
            <option value="sales">销量优先</option>
          </select>
        </label>
        <label>每页
          <select v-model.number="pageSize">
            <option :value="2">2 件</option>
            <option :value="12">12 件</option>
            <option :value="24">24 件</option>
            <option :value="48">48 件</option>
          </select>
        </label>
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

      <div v-if="loading" class="empty-state">
        <div class="empty-icon">⏳</div>
        <p>加载中...</p>
      </div>

      <div v-else-if="errorMsg" class="empty-state">
        <div class="empty-icon">⚠️</div>
        <p>{{ errorMsg }}</p>
        <button class="btn btn-primary" @click="loadProducts">重新加载</button>
      </div>

      <div v-else-if="products.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>暂无相关商品</p>
      </div>

      <div v-else class="products-grid">
        <GoodsCard v-for="product in products" :key="product.id" :goods="product" />
      </div>

      <nav v-if="!errorMsg && total > 0" class="catalog-pagination" aria-label="商品分页">
        <button class="btn" :disabled="loading || pageNumber <= 1" @click="pageNumber--">上一页</button>
        <span aria-live="polite">第 {{ pageNumber }} / {{ pageCount }} 页，共 {{ total }} 件</span>
        <button class="btn" :disabled="loading || pageNumber >= pageCount" @click="pageNumber++">下一页</button>
      </nav>

      <CartDrawer v-if="showCart" @close="closeCart" />
    </div>
  `,
});
