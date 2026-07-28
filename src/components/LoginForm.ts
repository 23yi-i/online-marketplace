import { defineComponent, ref } from 'vue/dist/vue.esm-bundler.js';
import './LoginForm.scss';

export default defineComponent({
  name: 'LoginForm',
  emits: ['login'],
  setup(_props, { emit }) {
    const account = ref('');
    const password = ref('');
    const loading = ref(false);

    const handleSubmit = () => {
      if (!account.value || !password.value) return;
      loading.value = true;
      setTimeout(() => {
        emit('login', { account: account.value, password: password.value });
        loading.value = false;
      }, 300);
    };

    return { account, password, loading, handleSubmit };
  },
  template: `
    <form class="login-form" @submit.prevent="handleSubmit">
      <div class="form-group">
        <label class="form-label">账号</label>
        <input v-model="account" type="text" class="form-input" placeholder="请输入账号" autocomplete="username" />
      </div>
      <div class="form-group">
        <label class="form-label">密码</label>
        <input v-model="password" type="password" class="form-input" placeholder="请输入密码" autocomplete="current-password" @keyup.enter="handleSubmit" />
      </div>
      <button type="submit" class="btn btn-primary btn-block btn-lg" :disabled="loading || !account || !password">
        {{ loading ? '登录中...' : '登 录' }}
      </button>
      <p class="login-tip">测试账号：admin / 123456</p>
    </form>
  `,
});
