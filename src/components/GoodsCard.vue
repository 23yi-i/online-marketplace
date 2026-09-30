<script setup lang="ts">
import { useCartStore } from '@/stores/cart';
import type { IProduct } from '@/mock/products';

const props = defineProps<{
  goods: IProduct;
}>();

const cartStore = useCartStore();

const addToCart = () => {
  cartStore.addCart(props.goods);
};
</script>

<template>
  <div class="goods-card">
    <div class="goods-image-wrapper">
      <img :src="goods.imageUrl" :alt="goods.name" class="goods-image" />
    </div>
    <div class="goods-info">
      <h3 class="goods-name">{{ goods.name }}</h3>
      <div class="goods-footer">
        <span class="goods-price">¥{{ goods.price }}</span>
        <button class="btn btn-primary btn-sm" @click="addToCart">
          加入购物车
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.goods-card {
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
