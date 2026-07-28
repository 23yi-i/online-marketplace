import { defineComponent, computed } from 'vue/dist/vue.esm-bundler.js';
import { useRoute } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useUserStore } from '@/stores/user';
import './NavBar.scss';

export default defineComponent({
  name: 'NavBar',
  setup() {
    const route = useRoute();
    const cartStore = useCartStore();
    const userStore = useUserStore();

    const navItems = [
      { path: '/user', name: '用户中心', icon: '👤' },
      { path: '/products', name: '商品', icon: '🛍️' },
      { path: '/orders', name: '订单', icon: '📋' },
    ];

    const isActive = (path: string) => {
      if (path === '/products') {
        return route.path.startsWith('/products');
      }
      return route.path === path;
    };

    return {
      navItems,
      cartStore,
      userStore,
      isActive,
    };
  },
  template: `
    <nav class="navbar">
      <div class="navbar-inner">
        <div class="logo">🛒 VueShop</div>
        <div class="nav-links">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="nav-link"
            :class="{ active: isActive(item.path) }"
          >
            <span class="nav-icon">{{ item.icon }}</span>
            <span>{{ item.name }}</span>
          </router-link>
        </div>
        <div class="nav-right">
          <div v-if="userStore.isLogin" class="user-info">
            <img :src="userStore.userInfo?.avatar" alt="avatar" class="avatar" />
            <span class="username">{{ userStore.userInfo?.name }}</span>
          </div>
        </div>
      </div>
    </nav>
  `,
});
