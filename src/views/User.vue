<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { useCartStore } from '@/stores/cart';
import LoginForm from '@/components/LoginForm.vue';
import UserInfo from '@/components/UserInfo.vue';

const userStore = useUserStore();
const cartStore = useCartStore();
const route = useRoute();
const router = useRouter();

const errorMsg = ref('');
const tipMsg = ref('');

const handleLogin = async (data: { account: string; password: string }) => {
  errorMsg.value = '';
  const success = await userStore.login(data.account, data.password);
  if (success) {
    // 登录成功后拉取服务端购物车（含退出登录前已加入的商品）
    await cartStore.loadCart();
    const redirect = (route.query.redirect as string) || '/products';
    router.push(redirect);
  } else {
    errorMsg.value = userStore.loginError || '账号或密码错误';
  }
};

const handleLogout = async () => {
  // 退出后停留在当前页，展示登录表单
  await cartStore.loadCart();
};

onMounted(() => {
  if (route.query.message) {
    tipMsg.value = route.query.message as string;
    // 清除 query 中的 message
    router.replace({ path: '/user', query: {} });
  }
});

watch(
  () => route.query.message,
  (val) => {
    if (val) {
      tipMsg.value = val as string;
    }
  }
);
</script>

<template>
  <div class="user-page">
    <div class="user-card">
      <div class="user-card-header">
        <div class="user-icon">👤</div>
        <h2 class="user-title">
          {{ userStore.isLogin ? '用户中心' : '登录' }}
        </h2>
        <p class="user-subtitle">
          {{ userStore.isLogin ? '管理您的账户信息' : '登录后开始购物之旅' }}
        </p>
      </div>

      <div v-if="tipMsg" class="tip-banner">
        {{ tipMsg }}
      </div>

      <div v-if="errorMsg" class="error-banner">
        {{ errorMsg }}
      </div>

      <div class="user-card-body">
        <LoginForm v-if="!userStore.isLogin" @login="handleLogin" />
        <UserInfo v-else @logout="handleLogout" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.user-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px - 48px);
  padding: 40px 20px;
}

.user-card {
  width: 100%;
  max-width: 420px;
  background: #fff;
  border-radius: $radius-xl;
  box-shadow: $shadow-lg;
  overflow: hidden;
}

.user-card-header {
  padding: 32px 32px 24px;
  text-align: center;
  background: linear-gradient(135deg, $primary 0%, #f97316 100%);
  color: #fff;
}

.user-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.user-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 6px 0;
}

.user-subtitle {
  font-size: $text-sm;
  opacity: 0.85;
  margin: 0;
}

.tip-banner {
  margin: 16px 24px 0;
  padding: 10px 14px;
  background: #fef3c7;
  color: #92400e;
  border-radius: $radius-md;
  font-size: $text-xs;
  text-align: center;
}

.error-banner {
  margin: 16px 24px 0;
  padding: 10px 14px;
  background: #fee2e2;
  color: #991b1b;
  border-radius: $radius-md;
  font-size: $text-xs;
  text-align: center;
}

.user-card-body {
  padding: 24px 32px 32px;
}
</style>
