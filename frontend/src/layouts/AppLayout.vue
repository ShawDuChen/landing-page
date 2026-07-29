<template>
  <div class="flex h-screen bg-slate-50 overflow-hidden">
    <!-- Sidebar -->
    <aside class="w-56 shrink-0 bg-slate-900 flex flex-col">
      <div class="px-5 py-6 border-b border-slate-700">
        <span class="text-white font-bold text-lg tracking-tight">🚀 LandingHub</span>
      </div>

      <nav class="flex-1 px-3 py-4 space-y-1">
        <RouterLink
          v-for="item in navItems" :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 text-sm font-medium transition-colors hover:bg-slate-800 hover:text-white"
          active-class="bg-slate-800 text-white"
        >
          <span class="text-base">{{ item.icon }}</span>
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="p-3 border-t border-slate-700">
        <div class="flex items-center gap-3 px-3 py-2 mb-2">
          <div class="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold">
            {{ userInitial }}
          </div>
          <span class="text-slate-300 text-sm truncate">{{ userStore.profile?.username }}</span>
        </div>
        <button
          @click="handleLogout"
          class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 text-sm hover:bg-red-900/40 hover:text-red-400 transition-colors"
        >
          <span>⎋</span> 退出登录
        </button>
      </div>
    </aside>

    <!-- Main -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <header class="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
        <h1 class="font-semibold text-slate-700 text-base">{{ currentTitle }}</h1>
        <span class="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
          {{ userStore.profile?.username }}
        </span>
      </header>
      <main class="flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useUserStore } from '../stores/user'

const auth = useAuthStore()
const userStore = useUserStore()
const route = useRoute()

onMounted(() => { if (!userStore.profile) userStore.fetchProfile() })

const navItems = [
  { to: '/dashboard', icon: '📊', label: '仪表盘' },
  { to: '/pages',     icon: '📄', label: '落地页' },
  { to: '/templates', icon: '🎨', label: '模板库' },
  { to: '/profile',   icon: '👤', label: '个人信息' },
]

const titleMap: Record<string, string> = {
  Dashboard: '仪表盘', Pages: '落地页管理', PageCreate: '新建落地页',
  PageEditor: '编辑落地页', PageLeads: '线索管理', PageStats: '数据统计',
  Templates: '模板库', Profile: '个人信息',
}

const currentTitle = computed(() => titleMap[route.name as string] ?? '')
const userInitial = computed(() => (userStore.profile?.username?.[0] ?? '?').toUpperCase())

function handleLogout() { auth.logout() }
</script>
