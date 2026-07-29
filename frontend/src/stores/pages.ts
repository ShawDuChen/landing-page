import { defineStore } from 'pinia'
import { ref } from 'vue'
import { pagesApi } from '../api/pages'
import type { LandingPage, PageStatus } from '../types'

export const usePagesStore = defineStore('pages', () => {
  const pages = ref<LandingPage[]>([])
  const current = ref<LandingPage | null>(null)
  const loading = ref(false)

  async function fetchPages(status?: PageStatus) {
    loading.value = true
    try {
      const res = await pagesApi.list(status)
      pages.value = res.data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchPage(id: number) {
    loading.value = true
    try {
      const res = await pagesApi.get(id)
      current.value = res.data.data
      return current.value
    } finally {
      loading.value = false
    }
  }

  async function createPage(data: { title: string; slug: string; description?: string; templateId?: number }) {
    const res = await pagesApi.create(data)
    const page = res.data.data
    pages.value.unshift(page)
    return page
  }

  async function updatePage(id: number, data: { title?: string; description?: string }) {
    const res = await pagesApi.update(id, data)
    const updated = res.data.data
    const idx = pages.value.findIndex((p) => p.id === id)
    if (idx !== -1) pages.value[idx] = updated
    if (current.value?.id === id) current.value = updated
    return updated
  }

  async function deletePage(id: number) {
    await pagesApi.delete(id)
    pages.value = pages.value.filter((p) => p.id !== id)
    if (current.value?.id === id) current.value = null
  }

  async function publishPage(id: number) {
    const res = await pagesApi.publish(id)
    const updated = res.data.data
    const idx = pages.value.findIndex((p) => p.id === id)
    if (idx !== -1) pages.value[idx] = updated
    if (current.value?.id === id) current.value = updated
    return updated
  }

  async function unpublishPage(id: number) {
    const res = await pagesApi.unpublish(id)
    const updated = res.data.data
    const idx = pages.value.findIndex((p) => p.id === id)
    if (idx !== -1) pages.value[idx] = updated
    if (current.value?.id === id) current.value = updated
    return updated
  }

  return {
    pages, current, loading,
    fetchPages, fetchPage, createPage, updatePage, deletePage, publishPage, unpublishPage,
  }
})
