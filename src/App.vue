<script setup lang="ts">
import NavBar from '@/components/NavBar.vue';
</script>

<template>
  <div class="app-container">
    <NavBar />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<style lang="scss" scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: $bg-page;
}

.main-content {
  flex: 1;
  padding: 24px;
  max-width: $content-max-width;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}
</style>
