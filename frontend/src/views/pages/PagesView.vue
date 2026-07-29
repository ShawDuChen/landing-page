<template>
  <div class="space-y-5">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-slate-800">落地页管理</h2>
      <RouterLink to="/pages/new"
        class="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
        ＋ 新建落地页
      </RouterLink>
    </div>

    <!-- Status tabs -->
    <div class="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
      <button v-for="tab in tabs" :key="tab.value"
        @click="switchTab(tab.value)"
        :class="[
          'px-4 py-1.5 rounded-md text-sm font-medium transition',
          activeTab === tab.value ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'
        ]">
        {{ tab.label }}
      </button>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-slate-400 text-sm">加载中...</div>
      <div v-else-if="pages.length === 0" class="py-16 text-center text-slate-400 text-sm">
        暂无落地页，<RouterLink to="/pages/new" class="text-indigo-600 hover:underline">立即创建</RouterLink>
      </div>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="border-b border-slate-100">
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">标题</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Slug</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">状态</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">发布时间</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">创建时间</th>
            <th class="px-5 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <tr v-for="page in pages" :key="page.id" class="hover:bg-slate-50 transition">
            <td class="px-5 py-3.5 font-medium text-slate-700">
              <RouterLink :to="`/pages/${page.id}`" class="hover:text-indigo-600 transition">{{ page.title }}</RouterLink>
            </td>
            <td class="px-5 py-3.5">
              <code class="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">/p/{{ page.slug }}</code>
            </td>
            <td class="px-5 py-3.5"><StatusBadge :status="page.status" /></td>
            <td class="px-5 py-3.5 text-slate-500">{{ page.publishedAt ? formatDate(page.publishedAt) : '—' }}</td>
            <td class="px-5 py-3.5 text-slate-500">{{ formatDate(page.createdAt) }}</td>
            <td class="px-5 py-3.5">
              <div class="flex items-center justify-end gap-3">
                <RouterLink :to="`/pages/${page.id}`" class="text-xs text-indigo-600 font-medium hover:underline">编辑</RouterLink>
                <RouterLink :to="`/pages/${page.id}/leads`" class="text-xs text-slate-500 hover:text-slate-700">线索</RouterLink>
                <RouterLink :to="`/pages/${page.id}/stats`" class="text-xs text-slate-500 hover:text-slate-700">统计</RouterLink>
                <button @click="handleDelete(page.id)"
                  class="text-xs text-red-500 hover:text-red-700 font-medium">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { usePagesStore } from '../../stores/pages'
import StatusBadge from '../../components/StatusBadge.vue'
import type { PageStatus } from '../../types'

const store = usePagesStore()
const pages = computed(() => store.pages)
const loading = computed(() => store.loading)
const activeTab = ref<PageStatus | ''>('')

const tabs = [
  { label: '全部', value: '' },
  { label: '草稿', value: 'DRAFT' },
  { label: '已发布', value: 'PUBLISHED' },
  { label: '已归档', value: 'ARCHIVED' },
]

onMounted(() => store.fetchPages())

function switchTab(val: string) {
  activeTab.value = val as PageStatus | ''
  store.fetchPages(val ? (val as PageStatus) : undefined)
}

async function handleDelete(id: number) {
  if (!confirm('确定要删除此落地页吗？此操作不可撤销。')) return
  await store.deletePage(id)
}

function formatDate(d: string) { return new Date(d).toLocaleDateString('zh-CN') }
</script>
