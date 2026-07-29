import http from './http'
import type { ApiResponse, Template } from '../types'

export const templatesApi = {
  list(category?: string) {
    return http.get<ApiResponse<Template[]>>('/templates', {
      params: category ? { category } : undefined,
    })
  },
  get(id: number) {
    return http.get<ApiResponse<Template>>(`/templates/${id}`)
  },
}
