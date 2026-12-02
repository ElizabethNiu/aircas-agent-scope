<template>
  <div class="projects-view">
    <page-header title="项目管理" description="集中管理项目目录、会话与工作空间文件，支撑项目化对话与结果沉淀。">
      <template #actions>
        <el-button type="primary" @click="openProjectDialog">
          <el-icon><Plus /></el-icon>新建项目
        </el-button>
      </template>
    </page-header>

    <stat-cards :stats="stats" />

    <div class="projects-grid">
      <article
        v-for="project in chatStore.projects"
        :key="project.id"
        class="project-card"
        :class="{ selected: selectedProjectId === project.id }"
        @click="selectProject(project.id)"
      >
        <div class="project-card-head">
          <span class="project-icon"><el-icon><FolderOpened /></el-icon></span>
          <el-dropdown trigger="click" @command="handleCommand($event, project)">
            <button class="card-more" type="button" @click.stop><el-icon><MoreFilled /></el-icon></button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="open">打开对话</el-dropdown-item>
                <el-dropdown-item command="detail">查看详情</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <h3>{{ project.name }}</h3>
        <p class="project-desc">{{ project.description || '暂无项目描述' }}</p>
        <div class="project-directory"><el-icon><Folder /></el-icon>{{ project.directory }}</div>
        <div class="project-card-foot">
          <span><el-icon><ChatDotRound /></el-icon>{{ sessionCount(project.id) }} 个会话</span>
          <span><el-icon><Document /></el-icon>{{ project.workspaceFiles?.length || 0 }} 个文件</span>
          <span class="project-updated">{{ project.updated }}</span>
        </div>
      </article>
    </div>

    <section v-if="selectedProject" class="panel detail-panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">项目详情 · {{ selectedProject.name }}</div>
          <div class="panel-subtitle">{{ selectedProject.directory }}</div>
        </div>
        <el-button text @click="selectedProjectId = ''"><el-icon><Close /></el-icon></el-button>
      </div>

      <div class="detail-body">
        <div class="detail-column">
          <div class="detail-label">关联会话</div>
          <div class="detail-list">
            <button
              v-for="session in projectSessions(selectedProject.id)"
              :key="session.id"
              type="button"
              class="detail-session"
              @click="openSession(session.id)"
            >
              <el-icon><ChatLineSquare /></el-icon>
              <span><strong>{{ session.title }}</strong><small>{{ session.time }} · {{ session.messages.length }} 条消息</small></span>
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </button>
            <div v-if="!projectSessions(selectedProject.id).length" class="detail-empty">该项目暂无会话</div>
          </div>
        </div>

        <div class="detail-column">
          <div class="detail-label">工作空间文件（{{ selectedProject.workspaceFiles?.length || 0 }}）</div>
          <div class="workspace-layout">
            <div class="workspace-tree">
              <button
                v-for="file in selectedProject.workspaceFiles || []"
                :key="file.path"
                type="button"
                class="workspace-file"
                :class="{ active: selectedFilePath === file.path }"
                @click="selectedFilePath = file.path"
              >
                <el-icon><Document /></el-icon><span>{{ file.path }}</span>
              </button>
              <div v-if="!selectedProject.workspaceFiles?.length" class="detail-empty">目录中暂无可预览文件</div>
            </div>
            <div class="workspace-preview">
              <template v-if="selectedFile">
                <div class="preview-head"><el-icon><Document /></el-icon>{{ selectedFile.path }}</div>
                <pre>{{ selectedFile.content || '该文件为二进制或内容未授权读取。' }}</pre>
              </template>
              <div v-else class="preview-empty">选择文件查看内容</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 新建项目弹窗 -->
    <el-dialog v-model="projectDialogVisible" title="新建项目" width="480px">
      <div class="dialog-form">
        <label>项目名称</label>
        <el-input v-model="newProjectName" placeholder="例如：智能体平台调研" />
        <label>项目目录</label>
        <el-input v-model="newProjectDirectory" placeholder="/projects/your-project" />
        <label>项目描述</label>
        <el-input v-model="newProjectDesc" type="textarea" :rows="3" placeholder="简要描述项目目标" />
        <p class="dialog-hint">新建后会自动创建一个所属会话，可在对话页继续使用。</p>
      </div>
      <template #footer>
        <el-button @click="projectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateProject">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 项目管理页面
 * 参考 Agent-28 的项目工作区，展示项目卡片、统计、会话与文件预览
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export default {
  name: 'ProjectsView',

  data() {
    return {
      selectedProjectId: '',
      selectedFilePath: '',
      projectDialogVisible: false,
      newProjectName: '',
      newProjectDirectory: '',
      newProjectDesc: ''
    }
  },

  computed: {
    /**
     * 对话 store
     * @returns {object} store 实例
     */
    chatStore() {
      return this.$store.chat
    },

    /**
     * 选中的项目
     * @returns {object|null} 项目
     */
    selectedProject() {
      return this.chatStore.projects.find(item => item.id === this.selectedProjectId) || null
    },

    /**
     * 选中的文件
     * @returns {object|null} 文件
     */
    selectedFile() {
      return this.selectedProject?.workspaceFiles?.find(item => item.path === this.selectedFilePath) || null
    },

    /**
     * 统计指标
     * @returns {Array} 指标数组
     */
    stats() {
      const projectCount = this.chatStore.projects.length
      const sessionCount = Object.values(this.chatStore.sessions).filter(item => !item.archived).length
      const fileCount = this.chatStore.projects.reduce((sum, item) => sum + (item.workspaceFiles?.length || 0), 0)
      return [
        ['项目总数', String(projectCount), '覆盖多个业务方向'],
        ['进行中会话', String(sessionCount), '含独立对话'],
        ['工作空间文件', String(fileCount), '可在线预览'],
        ['团队成员', '9', '跨项目协作']
      ]
    }
  },

  mounted() {
    // 拉取真实会话列表；官方暂无项目端点，项目卡片保留页面默认数据
    this.chatStore.loadPlatformData()
  },

  watch: {
    '$route.query.project': {
      immediate: true,
      handler(id) {
        if (id && this.chatStore.projects.some(item => item.id === id)) {
          this.selectedProjectId = id
        }
      }
    },
    selectedProjectId() {
      this.selectedFilePath = this.selectedProject?.workspaceFiles?.[0]?.path || ''
    }
  },

  methods: {
    /**
     * 统计项目的会话数
     * @param {string} projectId 项目 ID
     * @returns {number} 会话数
     */
    sessionCount(projectId) {
      return Object.values(this.chatStore.sessions).filter(item => item.projectId === projectId && !item.archived).length
    },

    /**
     * 获取项目的会话列表
     * @param {string} projectId 项目 ID
     * @returns {Array} 会话列表
     */
    projectSessions(projectId) {
      return Object.values(this.chatStore.sessions).filter(item => item.projectId === projectId && !item.archived)
    },

    /**
     * 选中项目
     * @param {string} id 项目 ID
     * @returns {void}
     */
    selectProject(id) {
      this.selectedProjectId = this.selectedProjectId === id ? '' : id
    },

    /**
     * 打开项目关联会话
     * @param {string} sessionId 会话 ID
     * @returns {void}
     */
    openSession(sessionId) {
      this.chatStore.activateSession(sessionId)
      this.$router.push({ name: 'chat' })
    },

    /**
     * 项目卡片菜单命令
     * @param {string} command 命令
     * @param {object} project 项目
     * @returns {void}
     */
    handleCommand(command, project) {
      if (command === 'detail') {
        this.selectedProjectId = project.id
      } else if (command === 'open') {
        const session = this.projectSessions(project.id)[0]
        if (session) this.openSession(session.id)
        else {
          this.chatStore.createSession(project.id)
          this.$router.push({ name: 'chat' })
        }
      }
    },

    /**
     * 打开新建项目弹窗
     * @returns {void}
     */
    openProjectDialog() {
      this.newProjectName = ''
      this.newProjectDirectory = ''
      this.newProjectDesc = ''
      this.projectDialogVisible = true
    },

    /**
     * 创建项目
     * @returns {void}
     */
    handleCreateProject() {
      if (!this.newProjectName.trim()) {
        this.$message.warning('请输入项目名称')
        return
      }
      const id = this.chatStore.createProject(
        this.newProjectName.trim(),
        this.newProjectDirectory.trim() || `/projects/${Date.now()}`
      )
      const created = this.chatStore.projects.find(item => item.id === id)
      if (created) created.description = this.newProjectDesc.trim()
      this.selectedProjectId = id
      this.projectDialogVisible = false
      this.$message.success('项目已创建')
    }
  }
}
</script>

<style lang="scss" scoped>
.projects-view {
  min-width: 0;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.project-card {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
  cursor: pointer;
  transition: transform 0.2s, border-color 0.2s;

  &:hover {
    transform: translateY(-2px);
    border-color: var(--accent);
  }

  &.selected {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  h3 {
    margin: 12px 0 6px;
    font-size: calc(15px * var(--font-scale));
  }
}

.project-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.project-icon {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 18px;
}

.card-more {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 8px;
  background: var(--panel-soft);
  color: var(--muted);
  cursor: pointer;
}

.project-desc {
  margin: 0;
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));
  line-height: 1.6;
  min-height: 38px;
}

.project-directory {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-card-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));

  span { display: inline-flex; align-items: center; gap: 4px; }
  .project-updated { margin-left: auto; }
}

.detail-panel {
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.panel-head {
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-bottom: 1px solid var(--line);

  .panel-title { font-size: calc(15px * var(--font-scale)); font-weight: 700; }
  .panel-subtitle { margin-top: 3px; color: var(--muted); font-size: calc(11px * var(--font-scale)); }
}

.detail-body {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 18px;
  padding: 18px;
}

.detail-label {
  margin-bottom: 10px;
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));
  font-weight: 700;
  letter-spacing: 0.04em;
}

.detail-list { display: grid; gap: 6px; }

.detail-session {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--panel-soft);
  color: var(--text);
  cursor: pointer;
  text-align: left;

  &:hover { border-color: var(--accent); background: var(--accent-soft); }

  > span { flex: 1; min-width: 0; }
  strong { display: block; font-size: calc(12px * var(--font-scale)); }
  small { display: block; color: var(--muted); font-size: calc(10px * var(--font-scale)); }
  .arrow { color: var(--muted); }
}

.detail-empty {
  padding: 14px;
  border-radius: 10px;
  background: var(--panel-soft);
  color: var(--muted-2);
  font-size: calc(11px * var(--font-scale));
  text-align: center;
}

.workspace-layout {
  display: grid;
  grid-template-columns: minmax(140px, 0.8fr) minmax(0, 1.2fr);
  gap: 10px;
  min-height: 220px;
}

.workspace-tree {
  display: grid;
  align-content: start;
  gap: 3px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel-soft);
  overflow-y: auto;
  max-height: 300px;
}

.workspace-file {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  text-align: left;
  font-size: calc(11px * var(--font-scale));

  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  &:hover { background: var(--panel); color: var(--text); }
  &.active { background: var(--accent-soft); color: var(--accent); font-weight: 650; }
}

.workspace-preview {
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel-soft);
  overflow: hidden;

  pre {
    margin: 0;
    padding: 12px;
    max-height: 276px;
    overflow: auto;
    color: var(--text);
    font-size: calc(11px * var(--font-scale));
    line-height: 1.7;
    white-space: pre-wrap;
    word-break: break-word;
  }
}

.preview-head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 12px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));
}

.preview-empty {
  height: 100%;
  min-height: 220px;
  display: grid;
  place-items: center;
  color: var(--muted-2);
  font-size: calc(11px * var(--font-scale));
}

.dialog-form {
  display: grid;
  gap: 8px;

  label { font-size: calc(12px * var(--font-scale)); font-weight: 650; }
  .dialog-hint { margin: 0; color: var(--muted); font-size: calc(11px * var(--font-scale)); }
}
</style>
