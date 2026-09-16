<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useUserStore } from '@/stores/user';
import type { IProduct } from '@/api/types';

const props = defineProps<{
  goods: IProduct;
}>();

const cartStore = useCartStore();
const userStore = useUserStore();
const route = useRoute();
const router = useRouter();

const pending = ref(false);
const feedback = ref('');
const feedbackType = ref<'success' | 'error'>('success');
let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

const showFeedback = (message: string, type: 'success' | 'error') => {
  feedback.value = message;
  feedbackType.value = type;
  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    feedback.value = '';
    feedbackTimer = null;
  }, 2000);
};

const addToCart = async () => {
  // 未登录：先去用户中心登录，登录后回到当前页
  if (!userStore.isLogin) {
    router.push({
      path: '/user',
      query: { redirect: route.fullPath, message: '请先登录' },
    });
    return;
  }

  if (pending.value) return;
  pending.value = true;
  try {
    await cartStore.addCart(props.goods);
    showFeedback('已加入购物车', 'success');
  } catch (error) {
    showFeedback((error as Error)?.message || '加入购物车失败', 'error');
  } finally {
    pending.value = false;
  }
};

onUnmounted(() => {
  if (feedbackTimer) clearTimeout(feedbackTimer);
});
</script>

<template>
  <div class="goods-card">
    <span v-if="feedback" class="goods-feedback" :class="feedbackType">
      {{ feedback }}
    </span>
    <div class="goods-image-wrapper">
      <img :src="goods.imageUrl" :alt="goods.name" class="goods-image" />
    </div>
    <div class="goods-info">
      <h3 class="goods-name">{{ goods.name }}</h3>
      <div class="goods-footer">
        <span class="goods-price">¥{{ goods.price }}</span>
        <button
          class="btn btn-primary btn-sm"
          :disabled="pending"
          @click="addToCart"
        >
          {{ pending ? '加入中...' : '加入购物车' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.goods-card {
  position: relative;
  background: #fff;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: $shadow-sm;
  border: 1px solid $border;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-4px);
    box-shadow: $shadow-lg;
  }
}

.goods-feedback {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  max-width: 90%;
  padding: 4px 10px;
  border-radius: $radius-md;
  font-size: $text-xs;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
  z-index: 2;

  &.success {
    background: $success;
  }

  &.error {
    background: $destructive;
  }
}

.goods-image-wrapper {
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: $accent;
}

.goods-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.goods-card:hover .goods-image {
  transform: scale(1.05);
}

.goods-info {
  padding: 12px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.goods-name {
  font-size: $text-sm;
  font-weight: 500;
  color: $foreground;
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
}

.goods-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.goods-price {
  font-size: $text-lg;
  font-weight: 700;
  color: $destructive;
}
</style>
