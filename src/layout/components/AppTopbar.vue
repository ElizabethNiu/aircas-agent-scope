<template>
  <header class="topbar">
    <div class="crumb">
      <div class="crumb-row">
        <span>工作空间</span>
        <span>/</span>
        <span>{{ currentTitle }}</span>
      </div>
      <h1>{{ currentTitle }}</h1>
    </div>

    <div class="top-actions">
      <div class="global-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input v-model="keyword" type="text" placeholder="搜索智能体、技能、任务…" />
      </div>

      <button class="icon-btn" type="button" title="通知">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7M10 20h4" />
        </svg>
      </button>

      <el-dropdown trigger="click" @command="handleThemeCommand">
        <button class="icon-btn" type="button" title="外观设置">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="9" />
            <circle cx="9" cy="9.6" r="1.1" fill="currentColor" stroke="none" />
            <circle cx="14.4" cy="9.6" r="1.1" fill="currentColor" stroke="none" />
            <circle cx="9.8" cy="14.8" r="1.1" fill="currentColor" stroke="none" />
          </svg>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="light" :disabled="theme === 'light'">浅色主题</el-dropdown-item>
            <el-dropdown-item command="dark" :disabled="theme === 'dark'">深色主题</el-dropdown-item>
            <el-dropdown-item command="tech" :disabled="theme === 'tech'">深空蓝主题</el-dropdown-item>
            <el-dropdown-item divided command="font">字体大小：{{ Math.round(fontScale * 100) }}%</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-dropdown trigger="click" @command="handleUserCommand">
        <button class="user-btn" type="button" title="用户菜单">
          <span class="user-avatar">{{ user?.name?.slice(0, 1) || 'A' }}</span>
          <span class="user-name">{{ user?.name || user?.username || '平台用户' }}</span>
          <el-icon><ArrowDown /></el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <button class="primary-btn" type="button" @click="$emit('create')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M12 5v14M5 12h14" />
        </svg>
        新建对话
      </button>
    </div>
  </header>
</template>

<script>
/**
 * 顶栏组件
 * 展示面包屑标题、搜索框、主题切换与新建对话入口
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 10:05:39
 */
export default {
  name: 'AppTopbar',

  props: {
    // 当前页面标题
    currentTitle: {
      type: String,
      default: '总览'
    },
    // 当前主题标识
    theme: {
      type: String,
      default: 'light'
    },
    // 字体缩放比例
    fontScale: {
      type: Number,
      default: 1
    }
  },

  emits: ['theme-change', 'font-adjust', 'create'],

  computed: {
    /**
     * 当前登录用户
     * @returns {object|null} 用户信息
     */
    user() {
      return this.$store.login.user
    }
  },

  data() {
    return {
      keyword: ''
    }
  },

  methods: {
    /**
     * 处理用户菜单指令
     * @param {string} command 指令标识
     * @returns {void}
     */
    handleUserCommand(command) {
      if (command !== 'logout') return
      this.$store.login.logout()
      this.$message.success('已退出登录')
      this.$router.replace({ name: 'login' })
    },

    /**
     * 处理主题下拉菜单指令
     * @param {string} command 指令标识
     * @returns {void}
     */
    handleThemeCommand(command) {
      if (command === 'font') {
        this.$emit('font-adjust')
        return
      }
      this.$emit('theme-change', command)
    }
  }
}
</script>

<style lang="scss" scoped>
.topbar {
  min-height: 78px;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 14px 24px;
  border-bottom: 1px solid var(--line);
}

.crumb {
  flex: 1;
  min-width: 0;
}

.crumb-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));
}

.crumb h1 {
  margin: 0;
  font-size: calc(21px * var(--font-scale));
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.global-search {
  width: 230px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel-soft);
  color: var(--muted);

  input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--text);
    font-size: calc(12px * var(--font-scale));
  }
}

.icon-btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--panel);
  cursor: pointer;
  transition: 0.18s ease;

  &:hover {
    background: var(--panel-soft);
    border-color: var(--line-strong);
  }
}

.user-btn {
  height: 40px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0 8px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: var(--text);
  cursor: pointer;

  &:hover { background: var(--panel-soft); }
}

.user-avatar {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: calc(12px * var(--font-scale));
  font-weight: 700;
}

.user-name { font-size: calc(12px * var(--font-scale)); }

.primary-btn {
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0 14px;
  border: 1px solid var(--ink);
  border-radius: 11px;
  background: var(--ink);
  color: var(--panel);
  cursor: pointer;
  font-size: calc(13px * var(--font-scale));
  font-weight: 600;
  transition: 0.18s ease;

  &:hover {
    opacity: 0.88;
  }
}
</style>
