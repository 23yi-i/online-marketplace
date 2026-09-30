import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { MOCK_USERS, type IUserInfo } from '@/mock/user';

export const useUserStore = defineStore(
  'user',
  () => {
    const isLogin = ref(false);
    const userInfo = ref<IUserInfo | null>(null);

    const login = (account: string, password: string): boolean => {
      const user = MOCK_USERS.find(
        (u) => u.account === account && u.password === password
      );
      if (user) {
        isLogin.value = true;
        userInfo.value = {
          name: user.name,
          avatar: user.avatar,
          registerTime: user.registerTime,
        };
        return true;
      }
      return false;
    };

    const logout = () => {
      isLogin.value = false;
      userInfo.value = null;
    };

    return {
      isLogin,
      userInfo,
      login,
      logout,
    };
  },
  {
    persist: {
      key: 'vue-shop-user',
      storage: localStorage,
    },
  }
);
