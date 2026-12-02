import { markRaw } from 'vue'
import { createPinia, defineStore } from 'pinia'
import { useAppStore } from '@/store/module/app'
import { useChatStore } from '@/views/ChatManage/store'
import { useLoginStore } from '@/login/store'

// 创建 Pinia 实例
export const pinia = createPinia()

/**
 * 通用 store：跨模块的共享状态，挂载到 this.$store 顶层
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 10:05:39
 */
export const useCommonStore = defineStore('common', {
  state() {
    return {
      // 全局加载态
      globalLoading: false
    }
  },

  actions: {
    /**
     * 设置全局加载态
     * @param {boolean} value 是否加载中
     * @returns {void}
     */
    setGlobalLoading(value) {
      this.globalLoading = value
    }
  }
})

// 汇总导出业务模块，供 main.js 统一挂载
export { useAppStore, useChatStore, useLoginStore }
