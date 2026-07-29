import http from './http'
import type { ApiResponse, LandingPage, PageStatus, Section, SeoMeta, LeadListResult, PageStat } from '../types'

// ─── Pages ───────────────────────────────────────────────
export const pagesApi = {
  list(status?: PageStatus) {
    return http.get<ApiResponse<LandingPage[]>>('/pages', {
      params: status ? { status } : undefined,
    })
  },
  get(id: number) {
    return http.get<ApiResponse<LandingPage>>(`/pages/${id}`)
  },
  create(data: { title: string; slug: string; description?: string; templateId?: number }) {
    return http.post<ApiResponse<LandingPage>>('/pages', data)
  },
  update(id: number, data: { title?: string; description?: string }) {
    return http.put<ApiResponse<LandingPage>>(`/pages/${id}`, data)
  },
  delete(id: number) {
    return http.delete<ApiResponse<null>>(`/pages/${id}`)
  },
  publish(id: number) {
    return http.post<ApiResponse<LandingPage>>(`/pages/${id}/publish`)
  },
  unpublish(id: number) {
    return http.post<ApiResponse<LandingPage>>(`/pages/${id}/unpublish`)
  },
}

// ─── Sections ────────────────────────────────────────────
export const sectionsApi = {
  list(pageId: number) {
    return http.get<ApiResponse<Section[]>>(`/pages/${pageId}/sections`)
  },
  create(pageId: number, data: { type: string; config: Record<string, unknown>; isVisible?: boolean }) {
    return http.post<ApiResponse<Section>>(`/pages/${pageId}/sections`, data)
  },
  update(pageId: number, sectionId: number, data: { type?: string; config?: Record<string, unknown>; isVisible?: boolean }) {
    return http.put<ApiResponse<Section>>(`/pages/${pageId}/sections/${sectionId}`, data)
  },
  delete(pageId: number, sectionId: number) {
    return http.delete<ApiResponse<null>>(`/pages/${pageId}/sections/${sectionId}`)
  },
  reorder(pageId: number, items: Array<{ id: number; sortOrder: number }>) {
    return http.put<ApiResponse<Section[]>>(`/pages/${pageId}/sections/reorder`, { items })
  },
}

// ─── SEO ─────────────────────────────────────────────────
export const seoApi = {
  get(pageId: number) {
    return http.get<ApiResponse<SeoMeta | null>>(`/pages/${pageId}/seo`)
  },
  upsert(pageId: number, data: { title?: string; description?: string; ogImage?: string }) {
    return http.put<ApiResponse<SeoMeta>>(`/pages/${pageId}/seo`, data)
  },
}

// ─── Leads ───────────────────────────────────────────────
export const leadsApi = {
  list(pageId: number, params?: { page?: number; pageSize?: number }) {
    return http.get<ApiResponse<LeadListResult>>(`/pages/${pageId}/leads`, { params })
  },
  exportUrl(pageId: number) {
    const token = localStorage.getItem('accessToken')
    return `/pages/${pageId}/leads/export?token=${token}`
  },
}

// ─── Stats ───────────────────────────────────────────────
export const statsApi = {
  get(pageId: number, params?: { startDate?: string; endDate?: string }) {
    return http.get<ApiResponse<PageStat[]>>(`/pages/${pageId}/stats`, { params })
  },
}
