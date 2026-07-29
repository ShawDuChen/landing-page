import http from './http'
import type { ApiResponse, AuthTokens, LoginPayload, RegisterPayload } from '../types'

export const authApi = {
  login(data: LoginPayload) {
    return http.post<ApiResponse<AuthTokens>>('/auth/login', data)
  },
  register(data: RegisterPayload) {
    return http.post<ApiResponse<{ id: number; username: string }>>('/auth/register', data)
  },
  refresh(refreshToken: string) {
    return http.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', { refreshToken })
  },
  logout(refreshToken: string) {
    return http.post<ApiResponse<null>>('/auth/logout', { refreshToken })
  },
}
