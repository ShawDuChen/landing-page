<template>
  <div class="min-h-screen bg-linear-to-br from-slate-900 to-indigo-950 flex items-center justify-center p-4">
    <div class="w-full max-w-sm">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="text-4xl mb-3">🚀</div>
        <h1 class="text-2xl font-bold text-white">LandingHub</h1>
        <p class="text-slate-400 mt-1 text-sm">落地页搭建平台</p>
      </div>

      <!-- Card -->
      <div class="bg-white rounded-2xl shadow-2xl p-8">
        <h2 class="text-xl font-semibold text-slate-800 mb-6">登录账号</h2>
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-600 mb-1.5">用户名</label>
            <input
              v-model="form.username" type="text" required
              placeholder="请输入用户名"
              class="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-600 mb-1.5">密码</label>
            <input
              v-model="form.password" type="password" required
              placeholder="请输入密码"
              class="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>

          <div v-if="error" class="flex items-center gap-2 bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg">
            <span>⚠</span> {{ error }}
          </div>

          <button
            type="submit" :disabled="loading"
            class="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium rounded-lg text-sm transition cursor-pointer"
          >
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </form>

        <p class="text-center text-sm text-slate-500 mt-5">
          没有账号？
          <RouterLink to="/register" class="text-indigo-600 font-medium hover:underline">立即注册</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const form = ref({ username: '', password: '' })
const loading = ref(false)
const error = ref('')

async function handleSubmit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(form.value)
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    error.value = err.response?.data?.message ?? '登录失败，请检查用户名和密码'
  } finally {
    loading.value = false
  }
}
</script>
