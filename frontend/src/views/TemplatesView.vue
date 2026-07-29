<template>
  <div class="space-y-5">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-slate-800">模板库</h2>
      <div class="flex items-center gap-2">
        <input v-model="search" placeholder="按分类筛选..." @keyup.enter="fetchList"
          class="px-3.5 py-2 border border-slate-200 rounded-lg text-sm w-48 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
        <button @click="fetchList" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition">筛选</button>
        <button @click="clearFilter" class="px-4 py-2 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50 transition">重置</button>
      </div>
    </div>

    <div v-if="loading" class="py-16 text-center text-slate-400 text-sm">加载中...</div>
    <div v-else-if="templates.length === 0" class="py-16 text-center text-slate-400 text-sm">
      <div class="text-4xl mb-3">🎨</div>
      暂无模板
    </div>
    <div v-else class="grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
      <div v-for="tpl in templates" :key="tpl.id"
        class="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group"
        @click="selectTemplate(tpl.id)">
        <div class="h-40 bg-linear-to-br from-slate-100 to-slate-50 flex items-center justify-center overflow-hidden">
          <img v-if="tpl.thumbnail" :src="tpl.thumbnail" :alt="tpl.name" class="w-full h-full object-cover" />
          <div v-else class="text-5xl opacity-40 group-hover:opacity-60 transition">🎨</div>
        </div>
        <div class="p-4">
          <div class="font-semibold text-slate-700 text-sm">{{ tpl.name }}</div>
          <div class="flex items-center justify-between mt-2">
            <span class="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{{ tpl.category }}</span>
            <span class="text-xs text-indigo-600 font-medium opacity-0 group-hover:opacity-100 transition">使用 →</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Detail modal -->
    <Teleport to="body">
      <div v-if="detail" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="detail = null">
        <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h3 class="font-semibold text-slate-800 text-lg">{{ detail.name }}</h3>
            <button @click="detail = null" class="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button>
          </div>
          <div class="px-6 py-5">
            <div class="flex items-center gap-2 mb-4">
              <span class="text-xs bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full font-medium">{{ detail.category }}</span>
            </div>
            <p class="text-sm text-slate-500">使用此模板将自动创建预设的区块配置，助你快速搭建落地页。</p>
          </div>
          <div class="px-6 pb-6 flex gap-3">
            <RouterLink
              :to="{ path: '/pages/new', query: { templateId: detail.id } }"
              class="flex-1 text-center py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition">
              使用此模板创建落地页
            </RouterLink>
            <button @click="detail = null" class="px-4 py-2.5 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50 transition">关闭</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { templatesApi } from '../api/templates'
import type { Template } from '../types'

const templates = ref<Template[]>([])
const loading = ref(false)
const search = ref('')
const detail = ref<Template | null>(null)

onMounted(fetchList)

async function fetchList() {
  loading.value = true
  try {
    const res = await templatesApi.list(search.value || undefined)
    templates.value = res.data.data
  } finally { loading.value = false }
}

function clearFilter() { search.value = ''; fetchList() }

async function selectTemplate(id: number) {
  const res = await templatesApi.get(id)
  detail.value = res.data.data
}
</script>
