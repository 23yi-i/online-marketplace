<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { pageProducts } from '@/api/product';
import type { IProduct } from '@/api/types';
import GoodsCard from '@/components/GoodsCard.vue';

/** 后端 categoryId=2 对应「日用百货」，见 API.md 第 8 节 */
const CATEGORY_ID = '2';

const products = ref<IProduct[]>([]);
const loading = ref(false);
const errorMsg = ref('');

const loadProducts = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    const page = await pageProducts({
      categoryId: CATEGORY_ID,
      page: 1,
      pageSize: 100,
    });
    products.value = page.records;
  } catch (error) {
    products.value = [];
    errorMsg.value = (error as Error)?.message || '商品加载失败';
  } finally {
    loading.value = false;
  }
};

onMounted(loadProducts);
</script>

<template>
  <div class="category-page">
    <div v-if="loading" class="state-tip">加载中...</div>

    <div v-else-if="errorMsg" class="state-tip">
      <p class="state-text">{{ errorMsg }}</p>
      <button class="btn btn-outline btn-sm" @click="loadProducts">重新加载</button>
    </div>

    <div v-else-if="products.length === 0" class="state-tip">
      暂无商品
    </div>

    <div v-else class="products-grid">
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

.state-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 20px;
  font-size: $text-sm;
  color: $muted-foreground;
}

.state-text {
  margin: 0;
}
</style>
