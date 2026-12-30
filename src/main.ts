import { createApp } from 'vue/dist/vue.esm-bundler.js';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import App from './App.ts';
import router from './router/index';
import { onUnauthorized } from './api/request';
import { useUserStore } from './stores/user';
import './styles/global.scss';

const app = createApp(App);
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

app.use(pinia);

const userStore = useUserStore(pinia);

// 接口返回 401 时（token 失效 / 已登出）清空内存中的登录态。
// request 层已负责清理 localStorage 与 token，并跳转 /user。
onUnauthorized(() => {
  userStore.reset();
});

// 启动时用持久化的 token 向服务端校验会话，失效则退回未登录状态
if (userStore.isLogin) {
  if (userStore.token) {
    void userStore.fetchProfile();
  } else {
    // 兼容旧版本只持久化了 isLogin / userInfo 的本地数据（无 token）
    userStore.reset();
  }
}

app.use(router);
app.mount('#app');
