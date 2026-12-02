<template>
  <aside class="collaboration-panel">
    <div class="panel-head">
      <div>
        <div class="panel-title">执行概览</div>
        <div class="panel-subtitle">当前会话的协同任务状态</div>
      </div>
      <el-button text circle @click="$emit('close')"
        ><el-icon><Close /></el-icon
      ></el-button>
    </div>

    <div class="panel-section">
      <div class="section-label">智能体团队</div>
      <div class="team-grid">
        <div
          v-for="(member, index) in chatStore.teamMembers"
          :key="index"
          class="team-item"
        >
          <span class="team-avatar">{{ member.name.slice(0, 1) }}</span>
          <div>
            <strong>{{ member.name }}</strong
            ><small>{{ member.role }}</small>
          </div>
        </div>
      </div>
    </div>

    <div class="panel-section">
      <div class="section-label">协同步骤</div>
      <div class="step-timeline">
        <div
          v-for="(step, index) in chatStore.latestSteps"
          :key="index"
          class="timeline-item"
        >
          <span class="timeline-dot" :class="statusTone(step.status)"></span>
          <div>
            <strong>{{ step.name }}</strong>
            <small>{{ step.detail }}</small>
          </div>
          <status-tag :text="step.status" />
        </div>
        <div v-if="!chatStore.latestSteps.length" class="side-empty">
          发送消息后展示执行步骤
        </div>
      </div>
    </div>

    <div class="panel-section">
      <div class="section-label">任务队列</div>
      <div class="task-list">
        <div v-for="task in chatStore.tasks" :key="task.id" class="task-item">
          <div class="task-item-head">
            <strong>{{ task.name }}</strong>
            <status-tag :text="task.status" />
          </div>
          <div class="task-item-meta">{{ task.agent }} · {{ task.start }}</div>
          <el-progress
            :percentage="task.progress"
            :stroke-width="6"
            :show-text="false"
            :color="progressColor(task.status)"
          />
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
/**
 * 对话管理 - 协同面板
 * 展示智能体团队、最近执行步骤与任务队列，数据来自页面 store
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:44:36
 */
export default {
  name: 'ChatCollaborationPanel',

  emits: ['close'],

  computed: {
    /**
     * 对话页面 store
     * @returns {object} store 实例
     */
    chatStore() {
      return this.$store.chat
    }
  },

  methods: {
    /**
     * 状态映射到主题色
     * @param {string} status 状态文本
     * @returns {string} 色调名称
     */
    statusTone(status) {
      const map = { 已完成: 'green', 执行中: 'blue', 排队中: 'orange' }
      return map[status] || 'muted'
    },

    /**
     * 任务进度条颜色
     * @param {string} status 状态文本
     * @returns {string} 颜色值
     */
    progressColor(status) {
      const map = {
        执行中: 'var(--accent)',
        已完成: 'var(--green)',
        排队中: 'var(--muted-2)',
        异常: 'var(--red)',
      }
      return map[status] || 'var(--accent)'
    }
  }
}
</script>

<style lang="scss" scoped>
.collaboration-panel {
  display: flex;
  flex-direction: column;
}

.panel-head {
  min-height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--line);

  .panel-title {
    font-size: calc(14px * var(--font-scale));
    font-weight: 700;
  }
  .panel-subtitle {
    margin-top: 2px;
    color: var(--muted);
    font-size: calc(11px * var(--font-scale));
  }
}

.panel-section {
  padding: 14px;
  border-bottom: 1px solid var(--line);
}

.section-label {
  margin-bottom: 10px;
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));
  font-weight: 700;
  letter-spacing: 0.04em;
}

.team-grid {
  display: grid;
  gap: 7px;
}

.team-item {
  display: flex;
  align-items: center;
  gap: 9px;

  .team-avatar {
    width: 30px;
    height: 30px;
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    border-radius: 10px;
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 700;
  }

  strong {
    display: block;
    font-size: calc(12px * var(--font-scale));
  }
  small {
    display: block;
    color: var(--muted);
    font-size: calc(10px * var(--font-scale));
  }
}

.step-timeline {
  display: grid;
  gap: 10px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;

  .timeline-dot {
    width: 8px;
    height: 8px;
    margin-top: 5px;
    flex: 0 0 auto;
    border-radius: 50%;
    background: var(--muted-2);
  }

  .timeline-dot.green {
    background: var(--green);
  }
  .timeline-dot.blue {
    background: var(--blue);
  }
  .timeline-dot.orange {
    background: var(--orange);
  }
  .timeline-dot.red {
    background: var(--red);
  }

  > div {
    flex: 1;
    min-width: 0;
  }
  strong {
    display: block;
    font-size: calc(12px * var(--font-scale));
  }
  small {
    display: block;
    color: var(--muted);
    font-size: calc(10px * var(--font-scale));
  }
}

.task-list {
  display: grid;
  gap: 10px;
}

.task-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: calc(12px * var(--font-scale));
}

.task-item-meta {
  margin: 3px 0 6px;
  color: var(--muted);
  font-size: calc(10px * var(--font-scale));
}

.side-empty {
  padding: 10px;
  color: var(--muted-2);
  font-size: calc(11px * var(--font-scale));
  text-align: center;
}
</style>
