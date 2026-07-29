import axios from 'axios'
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { ApiResponse } from '../types'
import { useAuthStore } from '../stores/auth'

const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:7815',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor: attach access token ──────────────
http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('accessToken')
  if (token && config.headers) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

// ── Response interceptor: unwrap data / handle 401 ────────
let isRefreshing = false
let pendingQueue: Array<(token: string) => void> = []

http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => response,
  async (error) => {
    const originalRequest = error.config

    // Auto-refresh on 401 (except for auth endpoints)
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/')
    ) {
      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        useAuthStore().logout()
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          pendingQueue.push((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`
            resolve(http(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const res = await axios.post<ApiResponse<{ accessToken: string }>>(
          `/api/auth/refresh`,
          { refreshToken }
        )
        const newToken = res.data.data.accessToken
        localStorage.setItem('accessToken', newToken)
        pendingQueue.forEach((cb) => cb(newToken))
        pendingQueue = []
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`
        return http(originalRequest)
      } catch {
        useAuthStore().logout()
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default http
