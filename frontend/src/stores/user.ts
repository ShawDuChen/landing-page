import { defineStore } from 'pinia'
import { ref } from 'vue'
import { userApi } from '../api/user'
import type { User } from '../types'

export const useUserStore = defineStore('user', () => {
  const profile = ref<User | null>(null)
  const loading = ref(false)

  async function fetchProfile() {
    loading.value = true
    try {
      const res = await userApi.getMe()
      profile.value = res.data.data
    } finally {
      loading.value = false
    }
  }

  async function updateProfile(data: Partial<Pick<User, 'email' | 'phone' | 'address' | 'birthday' | 'gender'>>) {
    const res = await userApi.updateMe(data)
    profile.value = res.data.data
    return profile.value
  }

  async function changePassword(oldPassword: string, newPassword: string) {
    await userApi.changePassword({ oldPassword, newPassword })
  }

  return { profile, loading, fetchProfile, updateProfile, changePassword }
})
