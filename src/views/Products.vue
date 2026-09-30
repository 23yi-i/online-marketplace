<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { CATEGORIES } from '@/mock/products';
import CartDrawer from '@/components/CartDrawer.vue';

const cartStore = useCartStore();
const route = useRoute();
const router = useRouter();

const showCart = ref(false);

const openCart = () => {
  showCart.value = true;
};

const closeCart = () => {
  showCart.value = false;
};

const switchCategory = (categoryId: string) => {
  router.push(`/products/${categoryId}`);
};

const isCategoryActive = (categoryId: string) => {
  return route.path === `/products/${categoryId}`;
};
</script>

<template>
  <div class="products-page">
    <!-- 分类导航 + 购物车 -->
    <div class="products-header">
      <div class="category-tabs">
        <button
          v-for="cat in CATEGORIES"
          :key="cat.id"
          class="category-tab"
          :class="{ active: isCategoryActive(cat.id) }"
          @click="switchCategory(cat.id)"
        >
          {{ cat.name }}
        </button>
      </div>
      <button class="cart-btn" @click="openCart">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path
            d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"
          ></path>
        </svg>
        <span v-if="cartStore.totalCount > 0" class="cart-badge">
          {{ cartStore.totalCount > 99 ? '99+' : cartStore.totalCount }}
        </span>
      </button>
    </div>

    <!-- 二级路由内容区 -->
    <div class="products-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </div>

    <!-- 购物车抽屉 -->
    <CartDrawer v-if="showCart" @close="closeCart" />
  </div>
</template>

<style lang="scss" scoped>
.products-page {
  display: flex;
  flex-direction: column;
  gap: $space-5;
}

.products-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  padding: 12px 20px;
  border-radius: $radius-lg;
  box-shadow: $shadow-sm;
  border: 1px solid $border;
}

.category-tabs {
  display: flex;
  gap: 4px;
}

.category-tab {
  padding: 8px 20px;
  font-size: $text-sm;
  font-weight: 500;
  color: $muted-foreground;
  background: transparent;
  border: none;
  border-radius: $radius-md;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    color: $primary;
    background: #fff7ed;
  }

  &.active {
    color: $primary;
    background: #ffedd5;
    font-weight: 600;
  }
}

.cart-btn {
  position: relative;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #ffedd5;
  color: $primary;
  border: none;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #fed7aa;
    transform: scale(1.05);
  }
}

.cart-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: $destructive;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.products-content {
  min-height: 400px;
}

// 路由切换淡入淡出
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
