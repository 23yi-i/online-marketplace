import { defineComponent, ref, watch } from 'vue/dist/vue.esm-bundler.js';
import './LoginForm.scss';

export default defineComponent({
  name: 'LoginForm',
  props: {
    registering: Boolean,
    loading: Boolean,
  },
  emits: ['login', 'register', 'toggle-mode'],
  setup(props, { emit }) {
    const account = ref('');
    const password = ref('');

    watch(() => props.registering, () => {
      password.value = '';
    });

    const handleSubmit = () => {
      if (props.loading || !account.value || !password.value) return;
      emit(props.registering ? 'register' : 'login', {
        account: account.value,
        password: password.value,
      });
    };

    return { account, password, handleSubmit };
  },
  template: `
    <form class="login-form" @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="auth-account" class="form-label">账号</label>
        <input id="auth-account" v-model.trim="account" type="text" class="form-input" placeholder="请输入账号" autocomplete="username" :disabled="loading" required />
      </div>
      <div class="form-group">
        <label for="auth-password" class="form-label">密码</label>
        <input id="auth-password" v-model="password" type="password" class="form-input" placeholder="请输入密码" :autocomplete="registering ? 'new-password' : 'current-password'" :disabled="loading" required />
      </div>
      <button type="submit" class="btn btn-primary btn-block btn-lg" :disabled="loading || !account || !password">
        {{ registering ? (loading ? '注册中...' : '注 册') : (loading ? '登录中...' : '登 录') }}
      </button>
      <p v-if="!registering" class="login-tip">测试账号：admin / 123456</p>
      <button type="button" class="btn auth-switch" :disabled="loading" @click="$emit('toggle-mode')">
        {{ registering ? '已有账号？返回登录' : '没有账号？立即注册' }}
      </button>
    </form>
  `,
});
