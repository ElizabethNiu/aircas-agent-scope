<template>
  <aside class="session-sidebar">
    <div class="chat-create-actions">
      <el-button class="create-btn" @click="openProjectDialog">
        <el-icon><Folder /></el-icon><span>新建项目</span>
      </el-button>
      <el-button class="create-btn" @click="$emit('new-chat')">
        <el-icon><ChatDotRound /></el-icon><span>新建对话</span>
      </el-button>
    </div>

    <div class="side-section">
      <div class="side-head">
        <span>项目</span><small>{{ chatStore.projects.length }}</small>
      </div>
      <div class="project-list">
        <div
          v-for="group in chatStore.groupedSessions"
          :key="group.project.id"
          class="project-group"
        >
          <div
            class="project-row-line"
            :class="{ active: currentProjectId === group.project.id }"
          >
            <button
              class="project-row"
              type="button"
              @click="chatStore.toggleProject(group.project.id)"
            >
              <span class="project-row-name">
                <el-icon><FolderOpened /></el-icon>{{ group.project.name }}
              </span>
              <el-icon
                class="project-chevron"
                :class="{ closed: group.project.expanded === false }"
                ><ArrowDown
              /></el-icon>
            </button>
            <el-dropdown
              trigger="click"
              @command="handleProjectCommand($event, group.project)"
            >
              <button class="project-menu-btn" type="button">
                <el-icon><MoreFilled /></el-icon>
              </button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="new"
                    >在此新建对话</el-dropdown-item
                  >
                  <el-dropdown-item command="detail"
                    >查看项目详情</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <div
            v-show="group.project.expanded !== false"
            class="project-sessions"
          >
            <button
              v-for="session in group.sessions"
              :key="session.id"
              type="button"
              class="session-row"
              :class="{ active: chatStore.activeSessionId === session.id }"
              @click="chatStore.activateSession(session.id)"
            >
              <el-icon><ChatLineSquare /></el-icon>
              <span>{{ session.title }}</span>
            </button>
            <div v-if="!group.sessions.length" class="side-empty">暂无对话</div>
          </div>
        </div>
      </div>
    </div>

    <div class="side-section standalone-section">
      <div class="side-head">
        <span>对话</span
        ><small>{{ chatStore.standaloneSessions.length }}</small>
      </div>
      <div class="standalone-list">
        <button
          v-for="session in chatStore.standaloneSessions"
          :key="session.id"
          type="button"
          class="session-row"
          :class="{ active: chatStore.activeSessionId === session.id }"
          @click="chatStore.activateSession(session.id)"
        >
          <el-icon><ChatDotRound /></el-icon>
          <span>{{ session.title }}</span>
        </button>
        <div v-if="!chatStore.standaloneSessions.length" class="side-empty">
          暂无独立对话
        </div>
      </div>
    </div>

    <div class="archive-section">
      <button
        class="archive-toggle"
        type="button"
        @click="archiveOpen = !archiveOpen"
      >
        <span
          ><el-icon><FolderChecked /></el-icon>已归档</span
        >
        <small>{{ chatStore.archivedSessions.length }}</small>
        <el-icon :class="{ closed: !archiveOpen }"><ArrowDown /></el-icon>
      </button>
      <div v-show="archiveOpen" class="archive-list">
        <button
          v-for="session in chatStore.archivedSessions"
          :key="session.id"
          type="button"
          class="session-row"
          @click="chatStore.activateSession(session.id)"
        >
          <el-icon><ChatLineSquare /></el-icon
          ><span>{{ session.title }}</span>
        </button>
      </div>
    </div>

    <!-- 新建项目弹窗 -->
    <el-dialog v-model="projectDialogVisible" title="新建项目" width="460px">
      <div class="dialog-form">
        <label>项目名称</label>
        <el-input v-model="newProjectName" placeholder="例如：智能体平台调研" />
        <label>项目目录</label>
        <el-input
          v-model="newProjectDirectory"
          placeholder="/projects/your-project"
        />
        <p class="dialog-hint">
          项目目录用于组织该会话的工作空间文件，当前为演示字段。
        </p>
      </div>
      <template #footer>
        <el-button @click="projectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateProject">创建</el-button>
      </template>
    </el-dialog>
  </aside>
</template>

<script>
/**
 * 对话管理 - 项目与会话侧栏
 * 负责项目分组、会话列表、归档区与新建项目弹窗
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:44:36
 */
export default {
  name: 'ChatSessionSidebar',

  data() {
    return {
      // 归档区展开状态
      archiveOpen: false,
      // 新建项目弹窗状态
      projectDialogVisible: false,
      newProjectName: '',
      newProjectDirectory: ''
    }
  },

  computed: {
    /**
     * 对话页面 store
     * @returns {object} store 实例
     */
    chatStore() {
      return this.$store.chat
    },

    /**
     * 当前项目 ID
     * @returns {string} 项目 ID
     */
    currentProjectId() {
      return this.chatStore.currentProject?.id || ''
    }
  },

  methods: {
    /**
     * 项目菜单命令
     * @param {string} command 命令
     * @param {object} project 项目
     * @returns {void}
     */
    handleProjectCommand(command, project) {
      if (command === 'new') {
        this.chatStore.createSession(project.id)
      } else if (command === 'detail') {
        this.$router.push({ name: 'projects', query: { project: project.id } })
      }
    },

    /**
     * 打开新建项目弹窗
     * @returns {void}
     */
    openProjectDialog() {
      this.newProjectName = ''
      this.newProjectDirectory = ''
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
      this.chatStore.createProject(
        this.newProjectName.trim(),
        this.newProjectDirectory.trim() || `/projects/${Date.now()}`
      )
      this.projectDialogVisible = false
      this.$message.success('项目已创建')
    }
  }
}
</script>

<style lang="scss" scoped>
.session-sidebar {
  display: flex;
  flex-direction: column;
  padding: 12px;
}

.chat-create-actions {
  display: grid;
  gap: 7px;
  margin-bottom: 10px;

  .create-btn {
    width: 100%;
    justify-content: center;
    border-color: var(--line);
    background: var(--panel-soft);
    color: var(--text);
    font-size: calc(12px * var(--font-scale));

    &:hover {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
    }
  }
}

.side-section {
  min-height: 0;
}

.side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 6px;
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));

  small {
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--panel-soft);
  }
}

.project-list {
  max-height: 38vh;
  overflow-y: auto;
  display: grid;
  gap: 7px;
  padding-right: 2px;
}

.project-group {
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel-soft);
  overflow: hidden;

  &:nth-child(2n) {
    --project-bg: var(--green-soft);
  }
  &:nth-child(3n) {
    --project-bg: var(--blue-soft);
  }
  --project-bg: var(--purple-soft);
}

.project-row-line {
  display: flex;
  align-items: center;

  &.active .project-row {
    color: var(--accent);
    background: var(--project-bg);
  }
}

.project-row {
  flex: 1;
  min-width: 0;
  min-height: 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 7px 9px;
  border: 0;
  background: transparent;
  color: var(--text);
  cursor: pointer;
  text-align: left;
  font-size: calc(12px * var(--font-scale));
  font-weight: 650;
}

.project-row-name {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-chevron {
  flex: 0 0 auto;
  transition: transform 0.18s;

  &.closed {
    transform: rotate(-90deg);
  }
}

.project-menu-btn {
  flex: 0 0 auto;
  width: 26px;
  height: 30px;
  border: 0;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

.project-sessions,
.standalone-list,
.archive-list {
  display: grid;
  gap: 2px;
  padding: 4px 6px 8px;
}

.session-row {
  width: 100%;
  min-height: 32px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  text-align: left;
  font-size: calc(12px * var(--font-scale));

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover {
    background: var(--panel-soft);
    color: var(--text);
  }

  &.active {
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 650;
  }
}

.standalone-section {
  margin-top: 8px;
  flex: 1;
  min-height: 100px;
  display: flex;
  flex-direction: column;
}

.standalone-list {
  flex: 1;
  overflow-y: auto;
}

.side-empty {
  padding: 10px;
  color: var(--muted-2);
  font-size: calc(11px * var(--font-scale));
  text-align: center;
}

.archive-section {
  margin-top: 6px;
  border-top: 1px solid var(--line);
  padding-top: 6px;
}

.archive-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 6px;
  border: 0;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-size: calc(12px * var(--font-scale));

  span {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 1;
  }
  small {
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--panel-soft);
  }
  .closed {
    transform: rotate(-90deg);
  }
}

.dialog-form {
  display: grid;
  gap: 8px;

  label {
    font-size: calc(12px * var(--font-scale));
    font-weight: 650;
  }
  .dialog-hint {
    margin: 0;
    color: var(--muted);
    font-size: calc(11px * var(--font-scale));
  }
}
</style>
