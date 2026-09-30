import { defineComponent } from 'vue/dist/vue.esm-bundler.js';
import { useCartStore } from '@/stores/cart';
import type { IProduct } from '@/mock/products';
import './GoodsCard.scss';

export default defineComponent({
  name: 'GoodsCard',
  props: {
    goods: { type: Object as () => IProduct, required: true },
  },
  setup(props) {
    const cartStore = useCartStore();
    const addToCart = () => cartStore.addCart(props.goods);
    return { addToCart };
  },
  template: `
    <div class="goods-card">
      <div class="goods-image-wrapper">
        <img :src="goods.imageUrl" :alt="goods.name" class="goods-image" />
      </div>
      <div class="goods-info">
        <h3 class="goods-name">{{ goods.name }}</h3>
        <div class="goods-footer">
          <span class="goods-price">¥{{ goods.price }}</span>
          <button class="btn btn-primary btn-sm" @click="addToCart">加入购物车</button>
        </div>
      </div>
    </div>
  `,
});
