<template>
  <aside class="sidebar" :class="{ 'sidebar-collapsed': collapsed }">
    <div class="brand">
      <div class="brand-mark">AS</div>
      <div class="brand-copy">
        <strong>AgentScope</strong>
        <span>智能体平台</span>
      </div>
      <button class="sidebar-toggle" type="button" title="折叠侧边栏" @click="handleToggle">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
    </div>

    <div class="nav-scroll">
      <div v-for="group in navGroups" :key="group.id" class="nav-group">
        <div class="nav-primary">
          <span class="nav-icon" v-html="group.icon"></span>
          <span>{{ group.label }}</span>
          <span class="chevron" :class="{ closed: group.closed }" @click="toggleGroup(group)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="m8 10 4 4 4-4" />
            </svg>
          </span>
        </div>
        <div class="nav-secondary" :class="{ closed: group.closed }">
          <a
            v-for="item in group.children"
            :key="item.id"
            href="javascript:;"
            :class="{ active: item.id === activeNav }"
            @click="handleNav(item)"
          >{{ item.label }}</a>
        </div>
      </div>
    </div>

    <div class="sidebar-foot">
      <div class="profile">
        <div class="avatar">EN</div>
        <div>
          <strong>Elizabeth Niu</strong>
          <small>平台管理员</small>
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
/**
 * 侧边栏组件
 * 展示品牌、分组导航与用户信息，支持整体折叠与分组展开
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 10:05:39
 */
export default {
  name: 'AppSidebar',

  props: {
    // 侧边栏是否折叠
    collapsed: {
      type: Boolean,
      default: false
    },
    // 当前激活的导航项 ID
    activeNav: {
      type: String,
      default: ''
    }
  },

  emits: ['toggle', 'nav-change'],

  data() {
    return {
      navGroups: [
        {
          id: 'workspace',
          label: '工作空间',
          closed: false,
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/></svg>',
          children: [
            { id: 'overview', label: '总览' },
            { id: 'chat', label: '对话' },
            { id: 'projects', label: '项目管理' }
          ]
        },
        {
          id: 'resources',
          label: '智能体资源',
          closed: false,
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>',
          children: [
            { id: 'agents', label: '智能体' },
            { id: 'orchestrations', label: '多智能体团队' },
            { id: 'skills', label: '技能' },
            { id: 'mcp', label: 'MCP 服务' },
            { id: 'models', label: '模型管理' }
          ]
        },
        {
          id: 'operations',
          label: '运行与监控',
          closed: false,
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
          children: [
            { id: 'monitor', label: '运行概览' },
            { id: 'task-monitor', label: '任务监控' }
          ]
        },
        {
          id: 'settings',
          label: '系统设置',
          closed: true,
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
          children: [
            { id: 'appearance', label: '外观设置' },
            { id: 'about', label: '关于平台' }
          ]
        }
      ]
    }
  },

  methods: {
    /**
     * 切换侧边栏折叠状态
     * @returns {void}
     */
    handleToggle() {
      this.$emit('toggle')
    },

    /**
     * 切换导航分组的展开状态
     * @param {object} group 分组数据
     * @returns {void}
     */
    toggleGroup(group) {
      group.closed = !group.closed
    },

    /**
     * 选中导航项
     * @param {object} item 导航项数据
     * @returns {void}
     */
    handleNav(item) {
      this.$emit('nav-change', item.id)
    }
  }
}
</script>

<style lang="scss" scoped>
.sidebar {
  position: sticky;
  top: 12px;
  height: calc(100vh - 24px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 26px;
  box-shadow: var(--shadow);
  transition: width 0.2s ease;
}

.brand {
  height: 78px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 14px 0 20px;
  border-bottom: 1px solid var(--line);
}

.brand-mark {
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--ink);
  color: var(--panel);
  font-weight: 800;
  letter-spacing: -1px;
}

.brand-copy {
  min-width: 0;
  white-space: nowrap;

  strong {
    display: block;
    font-size: calc(16px * var(--font-scale));
  }

  span {
    display: block;
    margin-top: 3px;
    color: var(--muted);
    font-size: calc(11px * var(--font-scale));
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
}

.sidebar-toggle {
  width: 30px;
  height: 30px;
  margin-left: auto;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--panel-soft);
  cursor: pointer;

  &:hover {
    background: var(--bg);
  }

  svg {
    width: 15px;
    height: 15px;
    transition: transform 0.2s;
  }
}

.nav-scroll {
  flex: 1;
  padding: 14px 10px 20px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.nav-group {
  margin-bottom: 8px;
}

.nav-primary {
  width: 100%;
  display: grid;
  grid-template-columns: 24px 1fr 18px;
  align-items: center;
  gap: 10px;
  padding: 10px 11px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  cursor: pointer;
  text-align: left;
  font-weight: 650;
  font-size: calc(14px * var(--font-scale));
}

.nav-icon {
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  color: var(--muted);

  :deep(svg) {
    width: 19px;
    height: 19px;
  }
}

.chevron {
  color: var(--muted);
  transition: transform 0.2s;

  &.closed {
    transform: rotate(-90deg);
  }
}

.nav-secondary {
  display: grid;
  gap: 3px;
  padding: 4px 4px 4px 42px;
  max-height: 420px;
  overflow: hidden;
  transition: max-height 0.25s ease, opacity 0.2s;

  &.closed {
    max-height: 0;
    opacity: 0;
    padding-top: 0;
    padding-bottom: 0;
  }

  a {
    color: var(--muted);
    text-decoration: none;
    font-size: calc(13px * var(--font-scale));
    padding: 8px 10px;
    border-radius: 9px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    &:hover {
      color: var(--text);
      background: var(--panel-soft);
    }

    &.active {
      color: var(--text);
      background: var(--bg);
      font-weight: 650;
    }
  }
}

.sidebar-foot {
  margin-top: auto;
  padding: 12px;
  border-top: 1px solid var(--line);
}

.profile {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px;
  border: 0;
  border-radius: 14px;
  background: var(--panel-soft);
  text-align: left;

  strong {
    display: block;
    font-size: calc(12px * var(--font-scale));
  }

  small {
    display: block;
    margin-top: 2px;
    color: var(--muted);
  }
}

.avatar {
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--ink);
  color: var(--panel);
  font-size: calc(12px * var(--font-scale));
  font-weight: 700;
}

.sidebar-collapsed {
  .brand-copy,
  .nav-primary > span:not(.nav-icon),
  .nav-secondary,
  .profile > div:last-child {
    display: none;
  }

  .brand {
    padding: 0;
    justify-content: center;
  }

  .sidebar-toggle {
    margin: 0;

    svg {
      transform: rotate(180deg);
    }
  }

  .nav-primary {
    display: grid;
    grid-template-columns: 1fr;
    place-items: center;
    padding: 11px;
  }

  .profile {
    justify-content: center;
    padding: 7px;
  }
}
</style>
