<template>
  <div class="about-view">
    <section class="hero panel">
      <div class="hero-mark"><el-icon><Connection /></el-icon></div>
      <h2>AgentScope 智能平台</h2>
      <p>基于 AgentScope 构建的智能体平台前端，直接对接 AgentScope API，提供从对话协同到资源管理的完整工作台。</p>
      <div class="hero-tags">
        <el-tag v-for="tag in tags" :key="tag" effect="light" round>{{ tag }}</el-tag>
      </div>
    </section>

    <div class="about-grid">
      <section v-for="card in cards" :key="card.title" class="panel about-card">
        <span class="card-icon"><el-icon><component :is="card.icon" /></el-icon></span>
        <h3>{{ card.title }}</h3>
        <p>{{ card.desc }}</p>
      </section>
    </div>

    <section class="panel info-panel">
      <div class="panel-head"><div class="panel-title">平台信息</div></div>
      <div class="info-grid">
        <div v-for="item in info" :key="item.label" class="info-item">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
/**
 * 关于平台页面
 * 介绍平台定位、核心能力与技术信息
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export default {
  name: 'AboutView',

  data() {
    return {
      tags: ['Vue 3', 'Vite', 'Element Plus', 'Echarts', 'Pinia', 'AgentScope API'],
      cards: [
        { title: '项目化对话', icon: 'ChatDotRound', desc: '以项目为单位组织会话与工作空间文件，让任务执行过程可追溯、结果可沉淀。' },
        { title: '多智能体协同', icon: 'Cpu', desc: '支持单智能体与多智能体团队，通过可视化步骤展示任务拆解、检索与汇总全过程。' },
        { title: '资源管理', icon: 'FolderOpened', desc: '统一管理智能体、Skill、MCP 服务与模型配置，形成可复用的平台能力资产。' },
        { title: '运行监控', icon: 'Monitor', desc: '从任务、工具、模型与 Token 多个维度观察平台运行状况，异常及时可见。' },
        { title: '主题切换', icon: 'Setting', desc: '内置浅色、深色与深空蓝三套主题，Element Plus 组件与图表同步换肤。' },
        { title: '私有化部署', icon: 'Connection', desc: '面向内网环境设计，采用 hash 路由与纯前端部署，无需服务端路由配置。' }
      ],
      info: [
        { label: '产品名称', value: 'AgentScope 智能平台' },
        { label: '前端框架', value: 'Vue 3 + Vite 6' },
        { label: 'UI 组件库', value: 'Element Plus 2.9' },
        { label: '图表库', value: 'Echarts 5.6' },
        { label: '对接方式', value: 'AgentScope API（AG-UI 对话 + 平台 REST 接口）' },
        { label: '部署形态', value: '内网私有化 · 纯前端' }
      ]
    }
  }
}
</script>

<style lang="scss" scoped>
.about-view {
  display: grid;
  gap: 14px;
}

.panel {
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
}

.hero {
  padding: 40px 32px;
  text-align: center;
}

.hero-mark {
  width: 58px;
  height: 58px;
  margin: 0 auto 16px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 28px;
}

.hero h2 {
  margin: 0;
  font-size: calc(26px * var(--font-scale));
  letter-spacing: -0.03em;
}

.hero p {
  max-width: 640px;
  margin: 10px auto 0;
  color: var(--muted);
  font-size: calc(13px * var(--font-scale));
  line-height: 1.7;
}

.hero-tags {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.about-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
}

.about-card {
  padding: 18px;

  .card-icon {
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: var(--panel-soft);
    color: var(--accent);
    font-size: 18px;
  }

  h3 { margin: 12px 0 6px; font-size: calc(14px * var(--font-scale)); }
  p { margin: 0; color: var(--muted); font-size: calc(12px * var(--font-scale)); line-height: 1.7; }
}

.info-panel { overflow: hidden; }

.panel-head {
  min-height: 56px;
  display: flex;
  align-items: center;
  padding: 12px 18px;
  border-bottom: 1px solid var(--line);
}

.panel-title { font-size: calc(15px * var(--font-scale)); font-weight: 700; }

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 0;
  padding: 6px 18px;
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
  font-size: calc(12px * var(--font-scale));

  span { color: var(--muted); }
  strong { font-weight: 650; text-align: right; }
}
</style>
