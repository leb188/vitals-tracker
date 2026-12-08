import { createRouter, createWebHistory } from 'vue-router';
import { isAuthenticated } from './auth.js';
import LoginView from './views/LoginView.vue';
import DashboardView from './views/DashboardView.vue';
import PatientDetailView from './views/PatientDetailView.vue';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true }
  },
  {
    path: '/',
    name: 'patients',
    component: DashboardView,
    meta: { requiresAuth: true }
  },
  {
    path: '/patients/:id',
    name: 'patient-detail',
    component: PatientDetailView,
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (to.meta.guestOnly && isAuthenticated.value) {
    return { name: 'patients' };
  }
});

export default router;