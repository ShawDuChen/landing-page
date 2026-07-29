<template>
  <div v-if="loading" class="py-16 text-center text-slate-400">加载中...</div>
  <div v-else-if="!page" class="py-16 text-center text-slate-400">落地页不存在</div>
  <div v-else class="space-y-5">

    <!-- Header -->
    <div class="flex items-start justify-between">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <RouterLink to="/pages" class="text-slate-400 hover:text-slate-600 text-sm">← 返回</RouterLink>
        </div>
        <h2 class="text-xl font-bold text-slate-800">{{ page.title }}</h2>
        <code class="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">/p/{{ page.slug }}</code>
      </div>
      <div class="flex items-center gap-2 flex-shrink-0">
        <StatusBadge :status="page.status" />
        <button v-if="page.status !== 'PUBLISHED'"
          @click="handlePublish" :disabled="actionLoading"
          class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition">
          发布
        </button>
        <button v-else
          @click="handleUnpublish" :disabled="actionLoading"
          class="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition">
          取消发布
        </button>
        <RouterLink :to="`/pages/${page.id}/leads`"
          class="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition">
          线索
        </RouterLink>
        <RouterLink :to="`/pages/${page.id}/stats`"
          class="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition">
          统计
        </RouterLink>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
      <button v-for="tab in editorTabs" :key="tab.value"
        @click="activeTab = tab.value"
        :class="['px-4 py-1.5 rounded-md text-sm font-medium transition', activeTab === tab.value ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700']">
        {{ tab.label }}
      </button>
    </div>

    <!-- Basic Info -->
    <div v-if="activeTab === 'info'" class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 max-w-xl">
      <form @submit.prevent="handleUpdateInfo" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">标题</label>
          <input v-model="infoForm.title" type="text" required maxlength="100"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">描述</label>
          <textarea v-model="infoForm.description" rows="4" maxlength="500"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none" />
        </div>
        <p v-if="infoMsg" :class="['text-sm', infoMsgType === 'success' ? 'text-emerald-600' : 'text-red-500']">{{ infoMsg }}</p>
        <button type="submit" :disabled="infoLoading"
          class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition cursor-pointer">
          {{ infoLoading ? '保存中...' : '保存' }}
        </button>
      </form>
    </div>

    <!-- Sections -->
    <div v-if="activeTab === 'sections'" class="space-y-3">
      <div class="flex justify-between items-center">
        <span class="text-sm text-slate-500">共 {{ sections.length }} 个区块</span>
        <button @click="showAddSection = true"
          class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition">
          ＋ 添加区块
        </button>
      </div>

      <div v-if="sections.length === 0"
        class="bg-white rounded-xl border border-dashed border-slate-200 py-16 text-center text-slate-400 text-sm">
        暂无区块，点击上方添加
      </div>
      <div v-else class="space-y-2">
        <div v-for="(sec, idx) in sections" :key="sec.id"
          class="bg-white rounded-xl border border-slate-100 shadow-sm px-5 py-4 flex items-center gap-4">
          <span class="text-slate-300 cursor-move text-xl">⠿</span>
          <div class="flex-1 min-w-0">
            <span class="font-semibold text-slate-700 text-sm">{{ sec.type }}</span>
            <span class="ml-2 text-xs text-slate-400">排序 #{{ sec.sortOrder }}</span>
          </div>
          <span :class="['text-xs px-2 py-0.5 rounded-full', sec.isVisible ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400']">
            {{ sec.isVisible ? '显示' : '隐藏' }}
          </span>
          <div class="flex items-center gap-1.5">
            <button @click="toggleVisible(sec)" class="px-2.5 py-1.5 text-xs border border-slate-200 rounded-md hover:bg-slate-50 transition">
              {{ sec.isVisible ? '隐藏' : '显示' }}
            </button>
            <button @click="openEditSection(sec)" class="px-2.5 py-1.5 text-xs border border-slate-200 rounded-md hover:bg-slate-50 transition">编辑</button>
            <button @click="moveUp(idx)" :disabled="idx === 0" class="px-2 py-1.5 text-xs border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-30 transition">↑</button>
            <button @click="moveDown(idx)" :disabled="idx === sections.length-1" class="px-2 py-1.5 text-xs border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-30 transition">↓</button>
            <button @click="handleDeleteSection(sec.id)" class="px-2.5 py-1.5 text-xs border border-red-200 text-red-500 rounded-md hover:bg-red-50 transition">删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- SEO -->
    <div v-if="activeTab === 'seo'" class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 max-w-xl">
      <form @submit.prevent="handleUpsertSeo" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">SEO 标题（≤100字符）</label>
          <input v-model="seoForm.title" type="text" maxlength="100"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">SEO 描述（≤320字符）</label>
          <textarea v-model="seoForm.description" rows="3" maxlength="320"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1.5">OG 图片 URL（≤2048字符）</label>
          <input v-model="seoForm.ogImage" type="url" maxlength="2048"
            placeholder="https://example.com/og.jpg"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
        </div>
        <p v-if="seoMsg" :class="['text-sm', seoMsgType === 'success' ? 'text-emerald-600' : 'text-red-500']">{{ seoMsg }}</p>
        <button type="submit" :disabled="seoLoading"
          class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition cursor-pointer">
          {{ seoLoading ? '保存中...' : '保存 SEO' }}
        </button>
      </form>
    </div>

    <!-- Add section modal -->
    <Teleport to="body">
      <div v-if="showAddSection" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="showAddSection = false">
        <div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h3 class="font-semibold text-slate-800">添加区块</h3>
            <button @click="showAddSection = false" class="text-slate-400 hover:text-slate-600 text-xl">×</button>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1.5">区块类型</label>
              <select v-model="newSection.type"
                class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                <option v-for="t in sectionTypes" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1.5">配置 JSON</label>
              <textarea v-model="newSection.configStr" rows="6"
                placeholder='{"key": "value"}'
                class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none" />
            </div>
            <p v-if="sectionError" class="text-sm text-red-500">{{ sectionError }}</p>
          </div>
          <div class="px-6 py-4 border-t border-slate-100 flex gap-3">
            <button @click="handleAddSection" :disabled="sectionLoading"
              class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition">
              {{ sectionLoading ? '添加中...' : '添加' }}
            </button>
            <button @click="showAddSection = false" class="px-4 py-2.5 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50 transition">取消</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Edit section modal -->
    <Teleport to="body">
      <div v-if="editingSection" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="editingSection = null">
        <div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h3 class="font-semibold text-slate-800">编辑区块</h3>
            <button @click="editingSection = null" class="text-slate-400 hover:text-slate-600 text-xl">×</button>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1.5">区块类型</label>
              <select v-model="editSection.type"
                class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                <option v-for="t in sectionTypes" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1.5">配置 JSON</label>
              <textarea v-model="editSection.configStr" rows="8"
                class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none" />
            </div>
            <p v-if="sectionError" class="text-sm text-red-500">{{ sectionError }}</p>
          </div>
          <div class="px-6 py-4 border-t border-slate-100 flex gap-3">
            <button @click="handleUpdateSection" :disabled="sectionLoading"
              class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition">
              {{ sectionLoading ? '保存中...' : '保存' }}
            </button>
            <button @click="editingSection = null" class="px-4 py-2.5 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50 transition">取消</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { usePagesStore } from '../../stores/pages'
import { sectionsApi, seoApi } from '../../api/pages'
import StatusBadge from '../../components/StatusBadge.vue'
import type { Section, SeoMeta } from '../../types'

const props = defineProps<{ id: number }>()
const store = usePagesStore()

const loading = ref(false)
const page = computed(() => store.current)
const activeTab = ref('info')
const actionLoading = ref(false)
const editorTabs = [
  { value: 'info', label: '基本信息' },
  { value: 'sections', label: '区块管理' },
  { value: 'seo', label: 'SEO 配置' },
]

const infoForm = ref({ title: '', description: '' })
const infoLoading = ref(false)
const infoMsg = ref('')
const infoMsgType = ref<'success'|'error'>('success')

const sections = ref<Section[]>([])
const showAddSection = ref(false)
const editingSection = ref<Section | null>(null)
const sectionTypes = ['hero','text','image','video','form','cta','testimonial','pricing','faq','countdown','features','banner','gallery','contact','custom']
const newSection = ref({ type: 'hero', configStr: '{\n  \n}' })
const editSection = ref({ type: 'hero', configStr: '{}' })
const sectionLoading = ref(false)
const sectionError = ref('')

const seoForm = ref({ title: '', description: '', ogImage: '' })
const seoLoading = ref(false)
const seoMsg = ref('')
const seoMsgType = ref<'success'|'error'>('success')

onMounted(async () => {
  loading.value = true
  try {
    await store.fetchPage(props.id)
    await Promise.all([loadSections(), loadSeo()])
  } finally { loading.value = false }
})

watch(page, (p) => {
  if (p) { infoForm.value.title = p.title; infoForm.value.description = p.description ?? '' }
}, { immediate: true })

async function loadSections() {
  const res = await sectionsApi.list(props.id)
  sections.value = res.data.data
}
async function loadSeo() {
  const res = await seoApi.get(props.id)
  const seo = res.data.data as SeoMeta | null
  if (seo) seoForm.value = { title: seo.title ?? '', description: seo.description ?? '', ogImage: seo.ogImage ?? '' }
}

function statusLabel(s: string) { return { DRAFT:'草稿', PUBLISHED:'已发布', ARCHIVED:'已归档' }[s] ?? s }

async function handlePublish() { actionLoading.value = true; try { await store.publishPage(props.id) } finally { actionLoading.value = false } }
async function handleUnpublish() { actionLoading.value = true; try { await store.unpublishPage(props.id) } finally { actionLoading.value = false } }

async function handleUpdateInfo() {
  infoLoading.value = true; infoMsg.value = ''
  try {
    await store.updatePage(props.id, { title: infoForm.value.title, description: infoForm.value.description })
    infoMsg.value = '保存成功！'; infoMsgType.value = 'success'
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    infoMsg.value = err.response?.data?.message ?? '保存失败'; infoMsgType.value = 'error'
  } finally { infoLoading.value = false }
}

async function handleAddSection() {
  sectionError.value = ''; sectionLoading.value = true
  try {
    const config = JSON.parse(newSection.value.configStr)
    await sectionsApi.create(props.id, { type: newSection.value.type, config })
    await loadSections()
    showAddSection.value = false
    newSection.value = { type: 'hero', configStr: '{\n  \n}' }
  } catch (e: unknown) {
    if (e instanceof SyntaxError) { sectionError.value = 'JSON 格式不合法'; return }
    const err = e as { response?: { data?: { message?: string } } }
    sectionError.value = err.response?.data?.message ?? '添加失败'
  } finally { sectionLoading.value = false }
}

function openEditSection(sec: Section) {
  editingSection.value = sec
  editSection.value = { type: sec.type, configStr: JSON.stringify(sec.config, null, 2) }
  sectionError.value = ''
}

async function handleUpdateSection() {
  if (!editingSection.value) return
  sectionError.value = ''; sectionLoading.value = true
  try {
    const config = JSON.parse(editSection.value.configStr)
    await sectionsApi.update(props.id, editingSection.value.id, { type: editSection.value.type, config })
    await loadSections(); editingSection.value = null
  } catch (e: unknown) {
    if (e instanceof SyntaxError) { sectionError.value = 'JSON 格式不合法'; return }
    const err = e as { response?: { data?: { message?: string } } }
    sectionError.value = err.response?.data?.message ?? '保存失败'
  } finally { sectionLoading.value = false }
}

async function handleDeleteSection(id: number) {
  if (!confirm('确定删除此区块？')) return
  await sectionsApi.delete(props.id, id); await loadSections()
}
async function toggleVisible(sec: Section) {
  await sectionsApi.update(props.id, sec.id, { isVisible: !sec.isVisible }); await loadSections()
}
async function moveUp(idx: number) {
  const items = sections.value.map((s, i) => ({ id: s.id, sortOrder: i === idx ? idx-1 : i === idx-1 ? idx : i }))
  await sectionsApi.reorder(props.id, items); await loadSections()
}
async function moveDown(idx: number) {
  const items = sections.value.map((s, i) => ({ id: s.id, sortOrder: i === idx ? idx+1 : i === idx+1 ? idx : i }))
  await sectionsApi.reorder(props.id, items); await loadSections()
}
async function handleUpsertSeo() {
  seoLoading.value = true; seoMsg.value = ''
  try {
    const payload: Record<string, string> = {}
    if (seoForm.value.title) payload.title = seoForm.value.title
    if (seoForm.value.description) payload.description = seoForm.value.description
    if (seoForm.value.ogImage) payload.ogImage = seoForm.value.ogImage
    if (!Object.keys(payload).length) { seoMsg.value = '请至少填写一个字段'; seoMsgType.value = 'error'; return }
    await seoApi.upsert(props.id, payload)
    seoMsg.value = '保存成功！'; seoMsgType.value = 'success'
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    seoMsg.value = err.response?.data?.message ?? '保存失败'; seoMsgType.value = 'error'
  } finally { seoLoading.value = false }
}
</script>
