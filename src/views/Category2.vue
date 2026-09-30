<script setup lang="ts">
import { computed } from 'vue';
import { MOCK_PRODUCTS } from '@/mock/products';
import GoodsCard from '@/components/GoodsCard.vue';

const products = computed(() =>
  MOCK_PRODUCTS.filter((p) => p.categoryId === 'category2')
);
</script>

<template>
  <div class="category-page">
    <div class="products-grid">
      <GoodsCard v-for="item in products" :key="item.id" :goods="item" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.category-page {
  width: 100%;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}
</style>
