<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useUserStore } from '@/stores/user';

const cartStore = useCartStore();
const userStore = useUserStore();
const route = useRoute();
const router = useRouter();

const navItems = [
  { path: '/user', name: '用户中心' },
  { path: '/products', name: '商品' },
  { path: '/orders', name: '订单' },
];

const isActive = (path: string) => {
  if (path === '/products') {
    return route.path.startsWith('/products');
  }
  return route.path === path;
};

const goTo = (path: string) => {
  router.push(path);
};
</script>

<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <div class="logo" @click="goTo('/products')">🛒 VueShop</div>
      <div class="nav-links">
        <div
          v-for="item in navItems"
          :key="item.path"
          class="nav-link"
          :class="{ active: isActive(item.path) }"
          @click="goTo(item.path)"
        >
          {{ item.name }}
        </div>
      </div>
      <div class="nav-right">
        <div v-if="userStore.isLogin" class="user-info">
          <img
            :src="userStore.userInfo?.avatar"
            alt="avatar"
            class="avatar"
          />
          <span class="username">{{ userStore.userInfo?.name }}</span>
        </div>
        <div v-else class="login-tip">未登录</div>
      </div>
    </div>
  </nav>
</template>

<style lang="scss" scoped>
.navbar {
  background: $navbar-bg;
  color: #fff;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.navbar-inner {
  max-width: $content-max-width;
  margin: 0 auto;
  padding: 0 $space-6;
  height: $navbar-height;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: $text-xl;
  font-weight: 700;
  letter-spacing: 0.5px;
  background: linear-gradient(135deg, #fca5a5 0%, $primary 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  cursor: pointer;
  user-select: none;
}

.nav-links {
  display: flex;
  gap: $space-2;
  align-items: center;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: $radius-md;
  color: $navbar-text;
  font-size: $text-sm;
  font-weight: 500;
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.1);
  }

  &.active {
    color: #fff;
    background: rgba(249, 115, 22, 0.25);
    box-shadow: inset 0 -2px 0 $primary;
  }
}

.nav-right {
  display: flex;
  align-items: center;
  gap: $space-4;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.username {
  font-size: $text-sm;
  color: rgba(255, 255, 255, 0.9);
}

.login-tip {
  font-size: $text-sm;
  color: rgba(255, 255, 255, 0.5);
}
</style>
