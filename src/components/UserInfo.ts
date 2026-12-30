import { defineComponent } from 'vue/dist/vue.esm-bundler.js';
import { useUserStore } from '@/stores/user';
import './UserInfo.scss';

export default defineComponent({
  name: 'UserInfo',
  emits: ['logout'],
  setup(_props, { emit }) {
    const userStore = useUserStore();
    const handleLogout = async () => {
      await userStore.logout();
      emit('logout');
    };
    return { userStore, handleLogout };
  },
  template: `
    <div class="user-info-card">
      <div class="user-header">
        <img :src="userStore.userInfo?.avatar" alt="avatar" class="user-avatar" />
        <div class="user-detail">
          <h3 class="user-name">{{ userStore.userInfo?.name }}</h3>
          <p class="user-meta">注册时间：{{ userStore.userInfo?.registerTime }}</p>
        </div>
      </div>
      <div class="user-actions">
        <button class="btn btn-outline btn-block" @click="handleLogout">退出登录</button>
      </div>
    </div>
  `,
});
