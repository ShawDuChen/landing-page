import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '../api/auth'
import type { LoginPayload, RegisterPayload, User } from '../types'
import router from '../router'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'))
  const refreshToken = ref<string | null>(localStorage.getItem('refreshToken'))
  const user = ref<User | null>(null)

  const isLoggedIn = computed(() => !!accessToken.value)

  function setTokens(access: string, refresh: string) {
    accessToken.value = access
    refreshToken.value = refresh
    localStorage.setItem('accessToken', access)
    localStorage.setItem('refreshToken', refresh)
  }

  async function login(payload: LoginPayload) {
    const res = await authApi.login(payload)
    const { accessToken: at, refreshToken: rt } = res.data.data
    setTokens(at, rt)
    await router.push('/dashboard')
  }

  async function register(payload: RegisterPayload) {
    await authApi.register(payload)
    // auto-login after register
    await login({ username: payload.username, password: payload.password })
  }

  async function logout() {
    try {
      if (refreshToken.value) {
        await authApi.logout(refreshToken.value)
      }
    } catch {
      // ignore errors on logout
    } finally {
      accessToken.value = null
      refreshToken.value = null
      user.value = null
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      router.push('/login')
    }
  }

  return { accessToken, refreshToken, user, isLoggedIn, login, register, logout, setTokens }
})
