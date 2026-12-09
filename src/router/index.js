import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import LogsView from '../views/LogsView.vue';
import UsersView from '../views/UsersView.vue';
import LokasiView from '../views/LokasiView.vue';
import PengaturanView from '../views/PengaturanView.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { guest: true },
  },
  {
    path: '/',
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/laporan' },
      { path: 'laporan', name: 'Laporan', component: LogsView },
      { path: 'users', name: 'Users', component: UsersView },
      { path: 'lokasi', name: 'Lokasi', component: LokasiView },
      { path: 'pengaturan', name: 'Pengaturan', component: PengaturanView },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('admin_token');
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else if (to.meta.guest && token) {
    next('/laporan');
  } else {
    next();
  }
});

export default router;
