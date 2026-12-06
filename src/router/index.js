import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
  },
  {
    path: '/portal',
    component: () => import('@/layout/PortalLayout.vue'),
    children: [
      { path: '', redirect: '/portal/home' },
      { path: 'home', name: 'PortalHome', component: () => import('@/views/portal/Home.vue') },
      { path: 'pets', name: 'PetList', component: () => import('@/views/portal/PetList.vue') },
      {
        path: 'pet/:id',
        name: 'PetDetail',
        component: () => import('@/views/portal/PetDetail.vue'),
      },
      { path: 'news', name: 'NewsList', component: () => import('@/views/portal/NewsList.vue') },
      {
        path: 'news/:id',
        name: 'NewsDetail',
        component: () => import('@/views/portal/NewsDetail.vue'),
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/portal/Profile.vue'),
        meta: { requireAuth: true },
      },
    ],
  },
  {
    path: '/admin',
    component: () => import('@/layout/AdminLayout.vue'),
    meta: { requireAuth: true, requireAdmin: true },
    children: [
      { path: '', redirect: '/admin/home' },
      { path: 'home', name: 'AdminHome', component: () => import('@/views/admin/Home.vue') },
      { path: 'pet', name: 'AdminPet', component: () => import('@/views/admin/PetManage.vue') },
      {
        path: 'category',
        name: 'AdminCategory',
        component: () => import('@/views/admin/CategoryManage.vue'),
      },
      {
        path: 'adoption',
        name: 'AdminAdoption',
        component: () => import('@/views/admin/AdoptionManage.vue'),
      },
      { path: 'news', name: 'AdminNews', component: () => import('@/views/admin/NewsManage.vue') },
      {
        path: 'comment',
        name: 'AdminComment',
        component: () => import('@/views/admin/CommentManage.vue'),
      },
      { path: 'user', name: 'AdminUser', component: () => import('@/views/admin/UserManage.vue') },
      {
        path: 'banner',
        name: 'AdminBanner',
        component: () => import('@/views/admin/BannerManage.vue'),
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('@/views/admin/Profile.vue'),
      },
    ],
  },
  { path: '/', redirect: '/portal/home' },
  { path: '/:pathMatch(.*)*', redirect: '/portal/home' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

/** 路由守卫 */
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.requireAuth && !userStore.isLoggedIn()) {
    next('/login')
    return
  }

  if (to.meta.requireAdmin && !userStore.isAdmin()) {
    next('/portal/home')
    return
  }

  next()
})

export default router
