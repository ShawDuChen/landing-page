<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-slate-800">仪表盘</h2>
      <RouterLink to="/pages/new"
        class="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
        ＋ 新建落地页
      </RouterLink>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-3 gap-4">
      <div v-for="s in statCards" :key="s.label"
        class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex flex-col gap-1">
        <span class="text-3xl font-bold" :class="s.color">{{ s.value }}</span>
        <span class="text-sm text-slate-500">{{ s.label }}</span>
      </div>
    </div>

    <!-- Recent pages -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-semibold text-slate-700">最近落地页</h3>
        <RouterLink to="/pages" class="text-xs text-indigo-600 hover:underline">查看全部</RouterLink>
      </div>

      <div v-if="loading" class="py-12 text-center text-slate-400 text-sm">加载中...</div>
      <div v-else-if="pages.length === 0" class="py-12 text-center text-slate-400 text-sm">
        暂无落地页，<RouterLink to="/pages/new" class="text-indigo-600 hover:underline">立即创建</RouterLink>
      </div>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="border-b border-slate-100">
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">标题</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Slug</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">状态</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">创建时间</th>
            <th class="px-5 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <tr v-for="page in recentPages" :key="page.id" class="hover:bg-slate-50 transition">
            <td class="px-5 py-3.5 font-medium text-slate-700">{{ page.title }}</td>
            <td class="px-5 py-3.5"><code class="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">/p/{{ page.slug }}</code></td>
            <td class="px-5 py-3.5"><StatusBadge :status="page.status" /></td>
            <td class="px-5 py-3.5 text-slate-500">{{ formatDate(page.createdAt) }}</td>
            <td class="px-5 py-3.5 text-right">
              <RouterLink :to="`/pages/${page.id}`" class="text-indigo-600 text-xs font-medium hover:underline">编辑</RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { usePagesStore } from '../stores/pages'
import StatusBadge from '../components/StatusBadge.vue'

const store = usePagesStore()
const pages = computed(() => store.pages)
const loading = computed(() => store.loading)
const recentPages = computed(() => pages.value.slice(0, 8))

const statCards = computed(() => [
  { label: '落地页总数', value: pages.value.length, color: 'text-indigo-600' },
  { label: '已发布', value: pages.value.filter(p => p.status === 'PUBLISHED').length, color: 'text-emerald-600' },
  { label: '草稿', value: pages.value.filter(p => p.status === 'DRAFT').length, color: 'text-amber-500' },
])

onMounted(() => store.fetchPages())

function formatDate(d: string) { return new Date(d).toLocaleDateString('zh-CN') }
</script>
