import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ── Public ──────────────────────────────────────────
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/LoginView.vue'),
      meta: { guest: true },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/RegisterView.vue'),
      meta: { guest: true },
    },

    // ── Authenticated layout ─────────────────────────────
    {
      path: '/',
      component: () => import('../layouts/AppLayout.vue'),
      meta: { requiresAuth: true },
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/DashboardView.vue'),
        },
        // Pages
        {
          path: 'pages',
          name: 'Pages',
          component: () => import('../views/pages/PagesView.vue'),
        },
        {
          path: 'pages/new',
          name: 'PageCreate',
          component: () => import('../views/pages/PageCreateView.vue'),
        },
        {
          path: 'pages/:id',
          name: 'PageEditor',
          component: () => import('../views/pages/PageEditorView.vue'),
          props: (route) => ({ id: Number(route.params.id) }),
        },
        {
          path: 'pages/:id/leads',
          name: 'PageLeads',
          component: () => import('../views/pages/PageLeadsView.vue'),
          props: (route) => ({ id: Number(route.params.id) }),
        },
        {
          path: 'pages/:id/stats',
          name: 'PageStats',
          component: () => import('../views/pages/PageStatsView.vue'),
          props: (route) => ({ id: Number(route.params.id) }),
        },
        // Templates
        {
          path: 'templates',
          name: 'Templates',
          component: () => import('../views/TemplatesView.vue'),
        },
        // Profile
        {
          path: 'profile',
          name: 'Profile',
          component: () => import('../views/ProfileView.vue'),
        },
      ],
    },

    // ── Catch-all ────────────────────────────────────────
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})

// Navigation guard
router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guest && auth.isLoggedIn) {
    return { name: 'Dashboard' }
  }
})

export default router
