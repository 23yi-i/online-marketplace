import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router';
import { useUserStore } from '@/stores/user';
import User from '@/views/User.ts';
import Products from '@/views/Products.ts';
import Orders from '@/views/Orders.ts';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/products',
  },
  {
    path: '/user',
    name: 'User',
    component: User,
    meta: { requiresAuth: false },
  },
  {
    path: '/products',
    name: 'Products',
    component: Products,
    meta: { requiresAuth: true },
  },
  {
    path: '/category1',
    name: 'Category1',
    component: Products,
    meta: { requiresAuth: true, catalogCategory: 'category1' },
  },
  {
    path: '/category2',
    name: 'Category2',
    component: Products,
    meta: { requiresAuth: true, catalogCategory: 'category2' },
  },
  {
    path: '/orders',
    name: 'Orders',
    component: Orders,
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/products',
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore();
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);

  if (requiresAuth && !userStore.isLogin) {
    next({
      path: '/user',
      query: { redirect: to.fullPath, message: '请先登录' },
    });
  } else if (to.path === '/user' && userStore.isLogin) {
    next('/products');
  } else {
    next();
  }
});

export default router;
