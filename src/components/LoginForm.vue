<script setup lang="ts">
import { ref } from 'vue';

const account = ref('');
const password = ref('');
const loading = ref(false);

const emit = defineEmits<{
  (e: 'login', data: { account: string; password: string }): void;
}>();

const handleSubmit = () => {
  if (!account.value || !password.value) {
    return;
  }
  loading.value = true;
  setTimeout(() => {
    emit('login', {
      account: account.value,
      password: password.value,
    });
    loading.value = false;
  }, 300);
};
</script>

<template>
  <form class="login-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label class="form-label">账号</label>
      <input
        v-model="account"
        type="text"
        class="form-input"
        placeholder="请输入账号"
        autocomplete="username"
      />
    </div>
    <div class="form-group">
      <label class="form-label">密码</label>
      <input
        v-model="password"
        type="password"
        class="form-input"
        placeholder="请输入密码"
        autocomplete="current-password"
        @keyup.enter="handleSubmit"
      />
    </div>
    <button
      type="submit"
      class="btn btn-primary btn-block btn-lg"
      :disabled="loading || !account || !password"
    >
      {{ loading ? '登录中...' : '登 录' }}
    </button>
    <p class="login-tip">测试账号：admin / 123456</p>
  </form>
</template>

<style lang="scss" scoped>
.login-form {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: $text-sm;
  font-weight: 500;
  color: $foreground;
}

.form-input {
  height: 44px;
  padding: 0 14px;
  font-size: $text-sm;
  border: 1px solid $input;
  border-radius: $radius-md;
  transition: all 0.2s;
  background: #fff;

  &:focus {
    border-color: $primary;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
  }

  &::placeholder {
    color: $muted-foreground;
  }
}

.login-tip {
  text-align: center;
  font-size: $text-xs;
  color: $muted-foreground;
  margin: 0;
}
</style>
