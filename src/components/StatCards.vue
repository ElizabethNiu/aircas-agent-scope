<template>
  <div class="stat-cards" :class="{ 'count-3': stats.length === 3 }">
    <div v-for="(item, index) in stats" :key="index" class="stat-card">
      <div class="stat-label">
        <span>{{ item[0] }}</span>
        <span class="stat-index">0{{ index + 1 }}</span>
      </div>
      <div class="stat-value">{{ item[1] }}</div>
      <div v-if="item[2]" class="stat-trend">{{ item[2] }}</div>
    </div>
  </div>
</template>

<script>
/**
 * 统计卡片组
 * 展示 3 或 4 个关键指标，沿用 Agent-28 的圆角卡片与柔和阴影风格
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export default {
  name: 'StatCards',

  props: {
    stats: {
      type: Array,
      default: () => []
    }
  }
}
</script>

<style lang="scss" scoped>
.stat-cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;

  &.count-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.stat-card {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--panel);
  box-shadow: var(--shadow);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
}

.stat-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));
}

.stat-index {
  color: var(--muted-2);
  font-size: calc(10px * var(--font-scale));
  letter-spacing: 0.08em;
}

.stat-value {
  margin-top: 10px;
  font-size: calc(26px * var(--font-scale));
  font-weight: 720;
  letter-spacing: -0.03em;
}

.stat-trend {
  margin-top: 5px;
  color: var(--green);
  font-size: calc(11px * var(--font-scale));
  font-weight: 650;
}
</style>
