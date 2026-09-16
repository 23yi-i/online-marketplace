import { defineComponent, onUnmounted, ref } from 'vue/dist/vue.esm-bundler.js';
import { useRoute, useRouter } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import { useUserStore } from '@/stores/user';
import type { IProduct } from '@/api/types';
import './GoodsCard.scss';

export default defineComponent({
  name: 'GoodsCard',
  props: {
    goods: { type: Object as () => IProduct, required: true },
  },
  setup(props) {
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

    return { pending, feedback, feedbackType, addToCart };
  },
  template: `
    <div class="goods-card">
      <span v-if="feedback" class="goods-feedback" :class="feedbackType">{{ feedback }}</span>
      <div class="goods-image-wrapper">
        <img :src="goods.imageUrl" :alt="goods.name" class="goods-image" />
      </div>
      <div class="goods-info">
        <h3 class="goods-name">{{ goods.name }}</h3>
        <div class="goods-footer">
          <span class="goods-price">¥{{ goods.price }}</span>
          <button class="btn btn-primary btn-sm" :disabled="pending" @click="addToCart">{{ pending ? '加入中...' : '加入购物车' }}</button>
        </div>
      </div>
    </div>
  `,
});
