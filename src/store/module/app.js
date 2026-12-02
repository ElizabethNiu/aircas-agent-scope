import { defineStore } from 'pinia'

/**
 * 应用业务模块 store
 * 管理主题、侧边栏折叠、字体缩放等全局界面偏好
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 10:05:39
 */
export const useAppStore = defineStore('app', {
  state() {
    return {
      // 当前主题：light / dark / tech
      theme: 'light',
      // 侧边栏是否折叠
      sidebarCollapsed: false,
      // 字体缩放比例
      fontScale: 1
    }
  },

  getters: {
    /**
     * 主题中文名称
     * @param {object} state 模块状态
     * @returns {string} 主题显示名
     */
    themeLabel(state) {
      const labels = { light: '浅色', dark: '深色', tech: '深空蓝' }
      return labels[state.theme] || '浅色'
    }
  },

  actions: {
    /**
     * 切换主题并同步到 html 根节点，便于 CSS 变量生效
     * @param {string} theme 主题标识
     * @returns {void}
     */
    setTheme(theme) {
      this.theme = theme
      document.documentElement.setAttribute('data-theme', theme)
      document
        .querySelector('meta[name="color-scheme"]')
        ?.setAttribute('content', theme === 'light' ? 'light' : 'dark')
    },

    /**
     * 切换侧边栏折叠状态
     * @returns {void}
     */
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },

    /**
     * 设置字体缩放比例并同步到 html 根节点
     * @param {number} value 缩放比例（0.8 ~ 1.3）
     * @returns {void}
     */
    setFontScale(value) {
      this.fontScale = value
      document.documentElement.style.setProperty('--font-scale', String(value))
    }
  }
})
