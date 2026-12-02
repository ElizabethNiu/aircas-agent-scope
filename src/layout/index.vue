<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': $store.app.sidebarCollapsed }">
    <app-sidebar
      :collapsed="$store.app.sidebarCollapsed"
      :active-nav="activeNav"
      @toggle="handleToggleSidebar"
      @nav-change="handleNavChange"
    />

    <main class="workspace">
      <app-topbar
        :current-title="currentTitle"
        :theme="$store.app.theme"
        :font-scale="$store.app.fontScale"
        @theme-change="handleThemeChange"
        @font-adjust="openFontDialog"
        @create="handleCreate"
      />

      <div class="main">
        <router-view v-slot="{ Component }">
          <component :is="Component" :theme="$store.app.theme" @view-all="handleViewAll" />
        </router-view>
      </div>
    </main>

    <el-dialog v-model="fontDialogVisible" title="字体大小" width="360px">
      <div class="font-dialog-body">
        <span class="font-dialog-label">字号缩放</span>
        <el-slider v-model="fontScalePercent" :min="80" :max="130" :step="5" show-stops />
        <span class="font-dialog-hint">当前 {{ fontScalePercent }}%，调整后实时预览</span>
      </div>
      <template #footer>
        <el-button @click="resetFontScale">恢复默认</el-button>
        <el-button type="primary" @click="fontDialogVisible = false">完成</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="noticeDialogVisible" title="操作提示" width="400px">
      <p class="notice-text">{{ noticeText }}</p>
      <template #footer>
        <el-button type="primary" @click="noticeDialogVisible = false">知道了</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import AppSidebar from '@/layout/components/AppSidebar.vue'
import AppTopbar from '@/layout/components/AppTopbar.vue'

/**
 * 布局主体组件
 * 作为路由布局父级承载侧边栏与顶栏，通过 router-view 渲染各级页面
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:11:45
 */
export default {
  name: 'LayoutIndex',

  components: {
    AppSidebar,
    AppTopbar
  },

  data() {
    return {
      fontDialogVisible: false,
      noticeDialogVisible: false,
      noticeText: '',
      fontScalePercent: 100
    }
  },

  computed: {
    /**
     * 当前页面标题，取自路由 meta
     * @returns {string} 标题文本
     */
    currentTitle() {
      return this.$route.meta.title || '总览'
    },

    /**
     * 当前激活的导航项，取自路由名称
     * @returns {string} 路由名称
     */
    activeNav() {
      return this.$route.name || 'overview'
    }
  },

  mounted() {
    // 初始化主题与字体缩放到根节点
    this.$store.app.setTheme(this.$store.app.theme)
    this.$store.app.setFontScale(this.$store.app.fontScale)
    this.fontScalePercent = Math.round(this.$store.app.fontScale * 100)
  },

  watch: {
    fontScalePercent(value) {
      this.$store.app.setFontScale(value / 100)
    }
  },

  methods: {
    /**
     * 切换侧边栏折叠状态
     * @returns {void}
     */
    handleToggleSidebar() {
      this.$store.app.toggleSidebar()
    },

    /**
     * 切换主题
     * @param {string} theme 主题标识
     * @returns {void}
     */
    handleThemeChange(theme) {
      this.$store.app.setTheme(theme)
    },

    /**
     * 打开字体大小设置弹窗
     * @returns {void}
     */
    openFontDialog() {
      this.fontScalePercent = Math.round(this.$store.app.fontScale * 100)
      this.fontDialogVisible = true
    },

    /**
     * 恢复默认字体大小
     * @returns {void}
     */
    resetFontScale() {
      this.fontScalePercent = 100
    },

    /**
     * 导航项切换：外观设置打开弹窗，其余跳转对应路由
     * @param {string} id 导航项标识
     * @returns {void}
     */
    handleNavChange(id) {
      if (id === 'appearance') {
        this.openFontDialog()
        return
      }
      if (this.$route.name !== id) {
        this.$router.push({ name: id })
      }
    },

    /**
     * 新建对话：创建会话并跳转对话页
     * @returns {void}
     */
    handleCreate() {
      this.$store.chat.createSession(null)
      this.$router.push({ name: 'chat' })
    },

    /**
     * 查看全部任务：跳转任务监控页
     * @returns {void}
     */
    handleViewAll() {
      this.$router.push({ name: 'task-monitor' })
    },

    /**
     * 显示操作提示弹窗
     * @param {string} text 提示内容
     * @returns {void}
     */
    showNotice(text) {
      this.noticeText = text
      this.noticeDialogVisible = true
    }
  }
}
</script>

<style lang="scss" scoped>
.app-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
  transition: grid-template-columns 0.2s ease;

  &.sidebar-collapsed {
    grid-template-columns: 74px minmax(0, 1fr);
  }
}

.workspace {
  min-width: 0;
  min-height: calc(100vh - 24px);
  overflow: hidden;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 26px;
  box-shadow: var(--shadow);
}

.main {
  padding: 22px;
  min-width: 0;
}

.font-dialog-body {
  display: grid;
  gap: 10px;
}

.font-dialog-label {
  font-size: calc(13px * var(--font-scale));
  font-weight: 650;
}

.font-dialog-hint {
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));
}

.notice-text {
  margin: 0;
  color: var(--text);
  font-size: calc(13px * var(--font-scale));
  line-height: 1.7;
}
</style>
