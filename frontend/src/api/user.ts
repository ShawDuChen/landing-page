import http from './http'
import type { ApiResponse, User } from '../types'

export const userApi = {
  getMe() {
    return http.get<ApiResponse<User>>('/users/me')
  },
  updateMe(data: Partial<Pick<User, 'email' | 'phone' | 'address' | 'birthday' | 'gender'>>) {
    return http.put<ApiResponse<User>>('/users/me', data)
  },
  changePassword(data: { oldPassword: string; newPassword: string }) {
    return http.put<ApiResponse<null>>('/users/me/password', data)
  },
}
