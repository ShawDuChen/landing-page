<template>
  <div class="space-y-5">
    <div>
      <RouterLink :to="`/pages/${id}`" class="text-sm text-slate-400 hover:text-slate-600 transition">← 返回编辑器</RouterLink>
      <h2 class="text-xl font-bold text-slate-800 mt-1">数据统计</h2>
    </div>

    <!-- Filter -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 px-5 py-4 flex items-end gap-4 flex-wrap">
      <div class="flex flex-col gap-1">
        <label class="text-xs font-medium text-slate-500">开始日期</label>
        <input v-model="startDate" type="date"
          class="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div class="flex flex-col gap-1">
        <label class="text-xs font-medium text-slate-500">结束日期</label>
        <input v-model="endDate" type="date"
          class="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <button @click="fetchStats" :disabled="loading"
        class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition">
        查询
      </button>
      <button @click="resetDates"
        class="px-4 py-2 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50 transition">
        最近 30 天
      </button>
    </div>

    <!-- Summary -->
    <div v-if="stats.length > 0" class="grid grid-cols-3 gap-4">
      <div v-for="s in summaryCards" :key="s.label"
        class="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <div class="text-2xl font-bold" :class="s.color">{{ s.value.toLocaleString() }}</div>
        <div class="text-sm text-slate-500 mt-1">{{ s.label }}</div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-slate-400 text-sm">加载中...</div>
      <div v-else-if="stats.length === 0" class="py-16 text-center text-slate-400 text-sm">该日期范围内暂无数据</div>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="border-b border-slate-100">
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">日期</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">PV（访问量）</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">UV（独立访客）</th>
            <th class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">表单提交</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <tr v-for="stat in stats" :key="stat.id" class="hover:bg-slate-50 transition">
            <td class="px-5 py-3.5 font-medium text-slate-700">{{ stat.date.slice(0, 10) }}</td>
            <td class="px-5 py-3.5 text-indigo-600 font-medium">{{ stat.pv }}</td>
            <td class="px-5 py-3.5 text-emerald-600 font-medium">{{ stat.uv }}</td>
            <td class="px-5 py-3.5 text-amber-600 font-medium">{{ stat.formSubmits }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { statsApi } from '../../api/pages'
import type { PageStat } from '../../types'

const props = defineProps<{ id: number }>()

const stats = ref<PageStat[]>([])
const loading = ref(false)

function defaultDates() {
  const today = new Date()
  const end = today.toISOString().slice(0, 10)
  const d = new Date(today); d.setDate(d.getDate() - 29)
  return { start: d.toISOString().slice(0, 10), end }
}
const { start, end } = defaultDates()
const startDate = ref(start)
const endDate = ref(end)

const summaryCards = computed(() => [
  { label: '总 PV', value: stats.value.reduce((s, r) => s + r.pv, 0), color: 'text-indigo-600' },
  { label: '总 UV', value: stats.value.reduce((s, r) => s + r.uv, 0), color: 'text-emerald-600' },
  { label: '表单提交', value: stats.value.reduce((s, r) => s + r.formSubmits, 0), color: 'text-amber-500' },
])

onMounted(fetchStats)

async function fetchStats() {
  loading.value = true
  try {
    const res = await statsApi.get(props.id, { startDate: startDate.value, endDate: endDate.value })
    stats.value = res.data.data
  } finally { loading.value = false }
}

function resetDates() {
  const d = defaultDates(); startDate.value = d.start; endDate.value = d.end; fetchStats()
}
</script>
