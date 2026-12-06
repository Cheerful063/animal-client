import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '@/utils/request'

/**
 * 用户状态管理
 */
export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  /** 设置登录信息 */
  function setLogin(data) {
    token.value = data.token
    user.value = data.user
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  /** 退出登录 */
  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  /** 刷新用户信息 */
  async function refreshUser() {
    const res = await request.get('/api/auth/info')
    user.value = res.data
    localStorage.setItem('user', JSON.stringify(res.data))
  }

  /** 是否管理员 */
  const isAdmin = () => user.value && user.value.role === 'admin'

  /** 是否已登录 */
  const isLoggedIn = () => !!token.value

  return { token, user, setLogin, logout, refreshUser, isAdmin, isLoggedIn }
})
