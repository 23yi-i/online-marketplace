import { defineComponent, computed, ref, onMounted } from 'vue/dist/vue.esm-bundler.js';
import { useUserStore } from '@/stores/user';
import { useCartStore } from '@/stores/cart';
import { useOrderStore } from '@/stores/order';
import { useRouter } from 'vue-router';
import Modal from '@/components/Modal.ts';
import LoginForm from '@/components/LoginForm.ts';
import UserInfo from '@/components/UserInfo.ts';
import './User.scss';

export default defineComponent({
  name: 'UserView',
  components: { Modal, LoginForm, UserInfo },
  setup() {
    const userStore = useUserStore();
    const cartStore = useCartStore();
    const orderStore = useOrderStore();
    const router = useRouter();
    const showLoginModal = ref(false);
    const loginError = ref('');
    const registering = ref(false);
    const authPending = ref(false);
    const authSuccess = ref('');

    onMounted(() => {
      if (!userStore.isLogin) {
        showLoginModal.value = true;
      }
    });

    const handleLogin = async (data: { account: string; password: string }) => {
      if (authPending.value) return;
      loginError.value = '';
      authSuccess.value = '';
      authPending.value = true;
      try {
        const success = await userStore.login(data.account, data.password);
        if (success) {
          showLoginModal.value = false;
          await router.push('/products');
          await orderStore.loadOrders();
        } else {
          loginError.value = userStore.loginError || '账号或密码错误';
        }
      } finally {
        authPending.value = false;
      }
    };

    const toggleAuthMode = () => {
      registering.value = !registering.value;
      loginError.value = '';
      authSuccess.value = '';
    };

    const openRegister = () => {
      if (!registering.value) toggleAuthMode();
      showLoginModal.value = true;
    };

    const openLogin = () => {
      if (registering.value) toggleAuthMode();
      showLoginModal.value = true;
    };

    const handleRegister = async (data: { account: string; password: string }) => {
      if (authPending.value) return;
      loginError.value = '';
      authPending.value = true;
      try {
        const result = await userStore.register(data.account, data.password);
        if (result.success) {
          registering.value = false;
          authSuccess.value = '注册成功，请登录';
        } else {
          loginError.value = result.message;
        }
      } finally {
        authPending.value = false;
      }
    };

    const handleLogout = async () => {
      await userStore.logout();
      await cartStore.loadCart();
      router.push('/products');
    };

    const stats = computed(() => [
      { label: '购物车商品', value: cartStore.totalCount, icon: '🛒', color: 'indigo' },
      { label: '订单数量', value: orderStore.orderList.length, icon: '📋', color: 'emerald' },
      { label: '累计消费', value: `¥${orderStore.totalSpent}`, icon: '💰', color: 'amber' },
    ]);

    return {
      userStore,
      showLoginModal,
      loginError,
      registering,
      authPending,
      authSuccess,
      openLogin,
      openRegister,
      toggleAuthMode,
      handleLogin,
      handleRegister,
      handleLogout,
      stats,
    };
  },
  template: `
    <div class="user-page">
      <div class="page-header">
        <h1 class="page-title">用户中心</h1>
        <p class="page-subtitle">管理您的账户信息和订单</p>
      </div>

      <div v-if="!userStore.isLogin" class="login-prompt">
        <div class="prompt-icon">🔐</div>
        <h2>请先登录</h2>
        <p>登录后可查看您的个人信息和订单记录</p>
        <button class="btn btn-primary btn-lg" @click="openLogin">立即登录</button>
        <button class="btn btn-lg auth-switch" @click="openRegister">立即注册</button>
      </div>

      <div v-else class="user-content">
        <UserInfo @logout="handleLogout" />

        <div class="stats-grid">
          <div v-for="stat in stats" :key="stat.label" class="stat-card" :class="stat.color">
            <div class="stat-icon">{{ stat.icon }}</div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <h3 class="section-title">快捷入口</h3>
          <div class="action-grid">
            <router-link to="/products" class="action-card">
              <span class="action-icon">🛍️</span>
              <span class="action-text">去购物</span>
            </router-link>
            <router-link to="/orders" class="action-card">
              <span class="action-icon">📦</span>
              <span class="action-text">我的订单</span>
            </router-link>
            <router-link to="/category1" class="action-card">
              <span class="action-icon">👕</span>
              <span class="action-text">服装分类</span>
            </router-link>
            <router-link to="/category2" class="action-card">
              <span class="action-icon">📱</span>
              <span class="action-text">数码分类</span>
            </router-link>
          </div>
        </div>
      </div>

      <Modal v-model:visible="showLoginModal" :title="registering ? '用户注册' : '用户登录'">
        <p v-if="authSuccess" role="status" class="auth-success">{{ authSuccess }}</p>
        <LoginForm
          :registering="registering"
          :loading="authPending"
          @login="handleLogin"
          @register="handleRegister"
          @toggle-mode="toggleAuthMode"
        />
        <p v-if="loginError" role="alert" class="login-error">{{ loginError }}</p>
      </Modal>
    </div>
  `,
});
