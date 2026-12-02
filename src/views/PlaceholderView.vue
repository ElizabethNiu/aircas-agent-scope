<template>
  <div class="placeholder">
    <div class="placeholder-inner panel">
      <div class="placeholder-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M12 3a9 9 0 1 0 8.5 6M20 3v6h-6" />
        </svg>
      </div>
      <h2>{{ title }}页面建设中</h2>
      <p>该模块将在接入 AgentScope API 后开放，当前可先体验「总览」页面。</p>
      <el-button type="primary" @click="goOverview">返回总览</el-button>
    </div>
  </div>
</template>

<script>
/**
 * 通用占位视图
 * 为尚未实现的导航路由提供统一空态展示，避免路由跳转后出现空白
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:11:45
 */
export default {
  name: 'PlaceholderView',

  computed: {
    /**
     * 当前页面标题，取自路由 meta
     * @returns {string} 标题文本
     */
    title() {
      return this.$route.meta.title || '该'
    }
  },

  methods: {
    /**
     * 返回总览页面
     * @returns {void}
     */
    goOverview() {
      this.$router.push({ name: 'overview' })
    }
  }
}
</script>

<style lang="scss" scoped>
.placeholder {
  min-height: 60vh;
  display: grid;
  place-items: center;
}

.placeholder-inner {
  width: 100%;
  max-width: 520px;
  padding: 48px 32px;
  text-align: center;
}

.placeholder-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 18px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  background: var(--panel-soft);
  color: var(--accent);
}

.placeholder-inner h2 {
  margin: 0 0 8px;
  font-size: calc(20px * var(--font-scale));
  letter-spacing: -0.02em;
}

.placeholder-inner p {
  margin: 0 0 22px;
  color: var(--muted);
  font-size: calc(13px * var(--font-scale));
  line-height: 1.7;
}
</style>
