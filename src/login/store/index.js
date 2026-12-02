import { defineStore } from 'pinia'

/**
 * 登录状态管理
 * 保存当前用户与登录状态，并提供本地持久化恢复能力
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 15:31:01
 */
export const useLoginStore = defineStore('login', {
  state() {
    return {
      // 当前登录用户，未登录时为 null
      user: null,
      // 登录状态是否已从本地存储恢复
      restored: false
    }
  },

  getters: {
    /**
     * 是否已登录
     * @param {object} state 模块状态
     * @returns {boolean} 登录状态
     */
    isLoggedIn(state) {
      return Boolean(state.user?.token)
    }
  },

  actions: {
    /**
     * 从本地存储恢复登录状态
     * @returns {void}
     */
    restoreSession() {
      try {
        const user = JSON.parse(
          localStorage.getItem('agentscope-user') || sessionStorage.getItem('agentscope-user') || 'null'
        )
        this.user = user?.token ? user : null
      } catch {
        this.user = null
        localStorage.removeItem('agentscope-user')
        sessionStorage.removeItem('agentscope-user')
      } finally {
        this.restored = true
      }
    },

    /**
     * 保存登录用户
     * @param {object} user 用户信息
     * @param {boolean} remember 是否持久化到本地存储
     * @returns {void}
     */
    setUser(user, remember = true) {
      this.user = user
      this.restored = true
      const storage = remember ? localStorage : sessionStorage
      localStorage.removeItem('agentscope-user')
      sessionStorage.removeItem('agentscope-user')
      storage.setItem('agentscope-user', JSON.stringify(user))
    },

    /**
     * 退出登录并清理本地会话
     * @returns {void}
     */
    logout() {
      this.user = null
      localStorage.removeItem('agentscope-user')
      sessionStorage.removeItem('agentscope-user')
    }
  }
})
