<template>
  <div class="max-w-2xl space-y-6">
    <div class="flex items-center gap-3">
      <RouterLink to="/pages" class="text-slate-400 hover:text-slate-600 transition">←</RouterLink>
      <h2 class="text-xl font-bold text-slate-800">新建落地页</h2>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-5">
      <form @submit.prevent="handleSubmit" class="space-y-5">
        <!-- Title -->
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">
            标题 <span class="text-red-400">*</span>
          </label>
          <input v-model="form.title" type="text" required maxlength="100"
            placeholder="落地页标题（1–100 字符）"
            @input="autoSlug"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
          />
        </div>

        <!-- Slug -->
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">
            Slug <span class="text-red-400">*</span>
          </label>
          <div class="flex items-center border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500">
            <span class="px-3 py-2.5 bg-slate-50 text-slate-400 text-sm border-r border-slate-200 whitespace-nowrap">/p/</span>
            <input v-model="form.slug" type="text" required
              placeholder="仅小写字母、数字、连字符"
              class="flex-1 px-3 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <p class="mt-1 text-xs text-slate-400">访客访问地址：/p/{{ form.slug || 'your-slug' }}</p>
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">描述</label>
          <textarea v-model="form.description" rows="3" maxlength="500"
            placeholder="落地页简介（可选，最多 500 字符）"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none"
          />
        </div>

        <!-- Template -->
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">使用模板（可选）</label>
          <select v-model="form.templateId"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white">
            <option :value="undefined">不使用模板（空白页）</option>
            <option v-for="tpl in templates" :key="tpl.id" :value="tpl.id">{{ tpl.name }}</option>
          </select>
        </div>

        <div v-if="error" class="flex items-center gap-2 bg-red-50 text-red-600 text-sm px-3 py-2.5 rounded-lg">
          <span>⚠</span> {{ error }}
        </div>

        <div class="flex items-center gap-3 pt-1">
          <button type="submit" :disabled="loading"
            class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition cursor-pointer">
            {{ loading ? '创建中...' : '创建落地页' }}
          </button>
          <RouterLink to="/pages" class="text-sm text-slate-500 hover:text-slate-700 transition">取消</RouterLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { usePagesStore } from '../../stores/pages'
import { templatesApi } from '../../api/templates'
import type { Template } from '../../types'

const store = usePagesStore()
const router = useRouter()
const route = useRoute()

const form = ref({ title: '', slug: '', description: '', templateId: undefined as number | undefined })
const templates = ref<Template[]>([])
const loading = ref(false)
const error = ref('')

onMounted(async () => {
  const res = await templatesApi.list()
  templates.value = res.data.data
  if (route.query.templateId) form.value.templateId = Number(route.query.templateId)
})

function autoSlug() {
  form.value.slug = form.value.title.toLowerCase()
    .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '')
}

async function handleSubmit() {
  error.value = ''
  loading.value = true
  try {
    const page = await store.createPage({
      title: form.value.title, slug: form.value.slug,
      description: form.value.description || undefined,
      templateId: form.value.templateId,
    })
    router.push(`/pages/${page.id}`)
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    error.value = err.response?.data?.message ?? '创建失败，请检查输入'
  } finally {
    loading.value = false
  }
}
</script>
