<template>
  <span class="status-tag" :class="'status-' + tone">
    <i class="status-dot"></i>
    {{ text }}
  </span>
</template>

<script>
/**
 * 状态标签组件
 * 将业务状态映射为主题色，替代硬编码颜色，保证三套主题下一致
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export default {
  name: 'StatusTag',

  props: {
    // 状态文本
    text: {
      type: String,
      default: ''
    }
  },

  computed: {
    /**
     * 状态对应的主题色
     * @returns {string} 色调名称
     */
    tone() {
      const map = {
        '运行中': 'green', '可用': 'green', '已完成': 'green', '健康': 'green', '成功': 'green',
        '调试中': 'orange', '降级': 'orange', '排队中': 'blue', '执行中': 'blue', '等待验证': 'orange',
        '异常': 'red', '失败': 'red', '离线': 'muted', '已归档': 'muted'
      }
      return map[this.text] || 'neutral'
    }
  }
}
</script>

<style lang="scss" scoped>
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: calc(11px * var(--font-scale));
  font-weight: 650;
  white-space: nowrap;
  background: var(--panel-soft);
  color: var(--muted);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-green { color: var(--green); background: var(--green-soft); }
.status-blue { color: var(--blue); background: var(--blue-soft); }
.status-orange { color: var(--orange); background: var(--orange-soft); }
.status-red { color: var(--red); background: var(--red-soft); }
.status-purple { color: var(--purple); background: var(--purple-soft); }
.status-muted { color: var(--muted); background: var(--panel-soft); }
.status-neutral { color: var(--muted); background: var(--panel-soft); }
</style>
