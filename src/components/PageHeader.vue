<template>
  <header class="page-header">
    <div class="page-header-copy">
      <h2>{{ title }}</h2>
      <p v-if="description">{{ description }}</p>
    </div>
    <div class="page-header-actions">
      <slot name="actions"></slot>
    </div>
  </header>
</template>

<script>
/**
 * 页面标题组件
 * 统一各管理页的标题区布局，保持 Agent-28 的排版风格
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export default {
  name: 'PageHeader',

  props: {
    title: { type: String, default: '' },
    description: { type: String, default: '' }
  }
}
</script>

<style lang="scss" scoped>
.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
}

.page-header-copy {
  min-width: 0;

  h2 {
    margin: 0 0 6px;
    font-size: calc(24px * var(--font-scale));
    letter-spacing: -0.025em;
  }

  p {
    margin: 0;
    color: var(--muted);
    font-size: calc(13px * var(--font-scale));
    line-height: 1.6;
  }
}

.page-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
}
</style>
