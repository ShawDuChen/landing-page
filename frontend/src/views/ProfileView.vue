<template>
  <div class="max-w-2xl space-y-6">
    <h2 class="text-xl font-bold text-slate-800">个人信息</h2>

    <!-- Profile -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
      <h3 class="font-semibold text-slate-700 mb-5">基本信息</h3>
      <form v-if="profile" @submit.prevent="handleUpdateProfile" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-500 mb-1.5">用户名</label>
            <input :value="profile.username" disabled
              class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-400 cursor-not-allowed" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-500 mb-1.5">邮箱</label>
            <input v-model="profileForm.email" type="email" placeholder="请输入邮箱"
              class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-500 mb-1.5">手机号</label>
            <input v-model="profileForm.phone" type="tel" placeholder="纯数字"
              class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-500 mb-1.5">生日</label>
            <input v-model="profileForm.birthday" type="date"
              class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-500 mb-1.5">性别</label>
            <select v-model="profileForm.gender"
              class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition">
              <option value="">不填写</option>
              <option value="MALE">男</option>
              <option value="FEMALE">女</option>
              <option value="OTHER">其他</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-500 mb-1.5">地址</label>
            <input v-model="profileForm.address" type="text" placeholder="请输入地址"
              class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
          </div>
        </div>
        <p v-if="profileMsg" :class="['text-sm', profileMsgType === 'success' ? 'text-emerald-600' : 'text-red-500']">{{ profileMsg }}</p>
        <button type="submit" :disabled="profileLoading"
          class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition cursor-pointer">
          {{ profileLoading ? '保存中...' : '保存信息' }}
        </button>
      </form>
    </div>

    <!-- Password -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
      <h3 class="font-semibold text-slate-700 mb-5">修改密码</h3>
      <form @submit.prevent="handleChangePassword" class="space-y-4 max-w-sm">
        <div>
          <label class="block text-sm font-medium text-slate-500 mb-1.5">当前密码</label>
          <input v-model="pwdForm.oldPassword" type="password" required
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-500 mb-1.5">新密码（至少8位）</label>
          <input v-model="pwdForm.newPassword" type="password" required minlength="8"
            class="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
        </div>
        <p v-if="pwdMsg" :class="['text-sm', pwdMsgType === 'success' ? 'text-emerald-600' : 'text-red-500']">{{ pwdMsg }}</p>
        <button type="submit" :disabled="pwdLoading"
          class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition cursor-pointer">
          {{ pwdLoading ? '修改中...' : '修改密码' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useUserStore } from '../stores/user'

const store = useUserStore()
const profile = computed(() => store.profile)
const profileForm = ref({ email: '', phone: '', birthday: '', gender: '', address: '' })
const profileLoading = ref(false)
const profileMsg = ref('')
const profileMsgType = ref<'success'|'error'>('success')
const pwdForm = ref({ oldPassword: '', newPassword: '' })
const pwdLoading = ref(false)
const pwdMsg = ref('')
const pwdMsgType = ref<'success'|'error'>('success')

onMounted(async () => { if (!store.profile) await store.fetchProfile(); syncForm() })
watch(profile, syncForm)

function syncForm() {
  if (!profile.value) return
  profileForm.value = {
    email: profile.value.email ?? '', phone: profile.value.phone ?? '',
    birthday: profile.value.birthday?.slice(0, 10) ?? '',
    gender: profile.value.gender ?? '', address: profile.value.address ?? '',
  }
}

async function handleUpdateProfile() {
  profileLoading.value = true; profileMsg.value = ''
  try {
    const payload: Record<string, string> = {}
    if (profileForm.value.email) payload.email = profileForm.value.email
    if (profileForm.value.phone) payload.phone = profileForm.value.phone
    if (profileForm.value.birthday) payload.birthday = profileForm.value.birthday
    if (profileForm.value.gender) payload.gender = profileForm.value.gender
    if (profileForm.value.address) payload.address = profileForm.value.address
    await store.updateProfile(payload)
    profileMsg.value = '保存成功！'; profileMsgType.value = 'success'
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    profileMsg.value = err.response?.data?.message ?? '保存失败'; profileMsgType.value = 'error'
  } finally { profileLoading.value = false }
}

async function handleChangePassword() {
  pwdLoading.value = true; pwdMsg.value = ''
  try {
    await store.changePassword(pwdForm.value.oldPassword, pwdForm.value.newPassword)
    pwdMsg.value = '密码修改成功！'; pwdMsgType.value = 'success'
    pwdForm.value = { oldPassword: '', newPassword: '' }
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } } }
    pwdMsg.value = err.response?.data?.message ?? '修改失败'; pwdMsgType.value = 'error'
  } finally { pwdLoading.value = false }
}
</script>
