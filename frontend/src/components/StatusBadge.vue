<template>
  <span :class="cls">{{ label }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PageStatus } from '../types'

const props = defineProps<{ status: PageStatus }>()

const map: Record<PageStatus, { label: string; cls: string }> = {
  DRAFT:     { label: '草稿',  cls: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200' },
  PUBLISHED: { label: '已发布', cls: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200' },
  ARCHIVED:  { label: '已归档', cls: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200' },
}

const label = computed(() => map[props.status]?.label ?? props.status)
const cls   = computed(() => map[props.status]?.cls ?? '')
</script>
