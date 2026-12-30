<script setup lang="ts">
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();

const emit = defineEmits<{
  (e: 'logout'): void;
}>();

const handleLogout = async () => {
  await userStore.logout();
  emit('logout');
};
</script>

<template>
  <div class="user-info-card">
    <div class="user-header">
      <img
        :src="userStore.userInfo?.avatar"
        alt="avatar"
        class="user-avatar"
      />
      <div class="user-detail">
        <h3 class="user-name">{{ userStore.userInfo?.name }}</h3>
        <p class="user-meta">
          注册时间：{{ userStore.userInfo?.registerTime }}
        </p>
      </div>
    </div>
    <div class="user-actions">
      <button class="btn btn-outline btn-block" @click="handleLogout">
        退出登录
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.user-info-card {
  background: #fff;
  border-radius: $radius-lg;
  padding: $space-6;
  box-shadow: $shadow-sm;
  border: 1px solid $border;
}

.user-header {
  display: flex;
  align-items: center;
  gap: $space-4;
  margin-bottom: $space-5;
}

.user-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: $accent;
  border: 3px solid #fed7aa;
}

.user-detail {
  flex: 1;
}

.user-name {
  font-size: $text-xl;
  font-weight: 600;
  color: $foreground;
  margin: 0 0 4px 0;
}

.user-meta {
  font-size: $text-sm;
  color: $muted-foreground;
  margin: 0;
}

.user-actions {
  padding-top: $space-4;
  border-top: 1px solid $border;
}
</style>
