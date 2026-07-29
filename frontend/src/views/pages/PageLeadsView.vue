<template>
  <div class="space-y-5">
    <div class="flex items-start justify-between">
      <div>
        <RouterLink :to="`/pages/${id}`" class="text-sm text-slate-400 hover:text-slate-600 transition">← 返回编辑器</RouterLink>
        <h2 class="text-xl font-bold text-slate-800 mt-1">线索管理</h2>
      </div>
      <a :href="exportUrl" target="_blank"
        class="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition">
        ⬇ 导出 CSV
      </a>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-slate-400 text-sm">加载中...</div>
      <div v-else-if="result.items.length === 0" class="py-16 text-center text-slate-400 text-sm">暂无线索数据</div>
      <template v-else>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100">
                <th v-for="h in headers" :key="h" class="text-left px-5 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="lead in result.items" :key="lead.id" class="hover:bg-slate-50 transition">
                <td class="px-5 py-3.5 text-slate-500 text-xs">{{ lead.id }}</td>
                <td class="px-5 py-3.5 font-medium text-slate-700">{{ lead.name || '—' }}</td>
                <td class="px-5 py-3.5 text-slate-600">{{ lead.email || '—' }}</td>
                <td class="px-5 py-3.5 text-slate-600">{{ lead.phone || '—' }}</td>
                <td class="px-5 py-3.5 text-slate-500 text-xs">{{ lead.utmSource || '—' }}</td>
                <td class="px-5 py-3.5 text-slate-500 text-xs">{{ lead.utmMedium || '—' }}</td>
                <td class="px-5 py-3.5 text-slate-500 text-xs">{{ lead.utmCampaign || '—' }}</td>
                <td class="px-5 py-3.5 text-slate-500 text-xs whitespace-nowrap">{{ formatDate(lead.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="flex items-center justify-between px-5 py-3.5 border-t border-slate-100">
          <span class="text-sm text-slate-500">共 <strong>{{ result.total }}</strong> 条线索</span>
          <div class="flex items-center gap-2">
            <select v-model="pageSize" @change="changePage(1)"
              class="px-2 py-1.5 border border-slate-200 rounded-md text-xs bg-white">
              <option :value="10">10条/页</option>
              <option :value="20">20条/页</option>
              <option :value="50">50条/页</option>
            </select>
            <button :disabled="page <= 1" @click="changePage(page - 1)"
              class="px-3 py-1.5 border border-slate-200 rounded-md text-xs hover:bg-slate-50 disabled:opacity-40 transition">上一页</button>
            <span class="text-xs text-slate-500 min-w-16 text-center">{{ page }} / {{ totalPages }}</span>
            <button :disabled="page >= totalPages" @click="changePage(page + 1)"
              class="px-3 py-1.5 border border-slate-200 rounded-md text-xs hover:bg-slate-50 disabled:opacity-40 transition">下一页</button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { leadsApi } from '../../api/pages'
import type { LeadListResult } from '../../types'

const props = defineProps<{ id: number }>()

const headers = ['ID', '姓名', '邮箱', '手机', '来源(UTM)', '媒介', '活动', '提交时间']
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const result = ref<LeadListResult>({ total: 0, page: 1, pageSize: 20, items: [] })
const totalPages = computed(() => Math.max(1, Math.ceil(result.value.total / pageSize.value)))
const exportUrl = computed(() => leadsApi.exportUrl(props.id))

onMounted(fetchLeads)

async function fetchLeads() {
  loading.value = true
  try {
    const res = await leadsApi.list(props.id, { page: page.value, pageSize: pageSize.value })
    result.value = res.data.data
  } finally { loading.value = false }
}

function changePage(p: number) { page.value = p; fetchLeads() }
function formatDate(d: string) { return new Date(d).toLocaleString('zh-CN') }
</script>
