<template>
  <div class="chat-view">
    <!-- 左侧：项目与会话 -->
    <aside class="chat-side">
      <div class="chat-create-actions">
        <el-button class="create-btn" @click="openProjectDialog">
          <el-icon><Folder /></el-icon><span>新建项目</span>
        </el-button>
        <el-button class="create-btn" @click="handleNewChat">
          <el-icon><ChatDotRound /></el-icon><span>新建对话</span>
        </el-button>
      </div>

      <div class="side-section">
        <div class="side-head"><span>项目</span><small>{{ chatStore.projects.length }}</small></div>
        <div class="project-list">
          <div v-for="group in chatStore.groupedSessions" :key="group.project.id" class="project-group">
            <div class="project-row-line" :class="{ active: currentProjectId === group.project.id }">
              <button class="project-row" type="button" @click="chatStore.toggleProject(group.project.id)">
                <span class="project-row-name">
                  <el-icon><FolderOpened /></el-icon>{{ group.project.name }}
                </span>
                <el-icon class="project-chevron" :class="{ closed: group.project.expanded === false }"><ArrowDown /></el-icon>
              </button>
              <el-dropdown trigger="click" @command="handleProjectCommand($event, group.project)">
                <button class="project-menu-btn" type="button"><el-icon><MoreFilled /></el-icon></button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="new">在此新建对话</el-dropdown-item>
                    <el-dropdown-item command="detail">查看项目详情</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <div v-show="group.project.expanded !== false" class="project-sessions">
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
        <div class="side-head"><span>对话</span><small>{{ chatStore.standaloneSessions.length }}</small></div>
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
          <div v-if="!chatStore.standaloneSessions.length" class="side-empty">暂无独立对话</div>
        </div>
      </div>

      <div class="archive-section">
        <button class="archive-toggle" type="button" @click="archiveOpen = !archiveOpen">
          <span><el-icon><FolderChecked /></el-icon>已归档</span>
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
            <el-icon><ChatLineSquare /></el-icon><span>{{ session.title }}</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- 中间：消息与输入 -->
    <section class="chat-main">
      <div class="chat-main-head">
        <div class="chat-main-title">
          <el-icon><ChatLineSquare /></el-icon>
          <div>
            <strong>{{ currentSession?.title || '新对话' }}</strong>
            <small>{{ currentProject ? currentProject.name : '独立对话' }} · {{ chatStore.selectedAgentName }}</small>
          </div>
        </div>
        <div class="chat-main-actions">
          <el-tooltip content="对话详情" placement="bottom">
            <el-button circle text @click="detailOpen = !detailOpen"><el-icon><Tickets /></el-icon></el-button>
          </el-tooltip>
          <el-tooltip content="新建对话" placement="bottom">
            <el-button circle text @click="handleNewChat"><el-icon><Plus /></el-icon></el-button>
          </el-tooltip>
        </div>
      </div>

      <div ref="messageList" class="messages">
        <div v-if="!currentMessages.length" class="welcome">
          <div class="welcome-mark"><el-icon><ChatDotRound /></el-icon></div>
          <h2>从一个新任务开始</h2>
          <p>选择智能体、技能、模型和项目目录，然后描述你希望完成的目标。</p>
          <div class="suggestions">
            <button v-for="prompt in suggestions" :key="prompt" type="button" class="suggestion" @click="sendPrompt(prompt)">
              {{ prompt }}
            </button>
          </div>
        </div>

        <template v-else>
          <div v-for="(message, index) in currentMessages" :key="index" class="message" :class="message.role">
            <template v-if="message.role === 'assistant'">
              <div class="msg-meta">协同助手 · {{ message.time || '刚刚' }}</div>
              <div class="msg-body">
                <div class="msg-text">{{ message.text }}</div>
                <div v-if="message.steps?.length" class="msg-steps">
                  <div v-for="(step, stepIndex) in message.steps" :key="stepIndex" class="msg-step">
                    <span class="step-index">0{{ stepIndex + 1 }}</span>
                    <div class="step-copy">
                      <strong>{{ step.name }}</strong>
                      <span>{{ step.detail }}</span>
                    </div>
                    <status-tag :text="step.status" />
                  </div>
                </div>
              </div>
            </template>
            <template v-else>
              <div class="user-bubble">{{ message.text }}</div>
            </template>
          </div>
        </template>
      </div>

      <div class="chat-input">
        <div class="composer-tools">
          <el-dropdown trigger="click" @command="handleAgentCommand">
            <button class="composer-tool" type="button">
              <el-icon><User /></el-icon><span>{{ chatStore.selectedAgentName }}</span><el-icon><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <template v-for="(option, groupName) in agentOptionGroups" :key="groupName">
                  <div class="dropdown-group-title">{{ groupName }}</div>
                  <el-dropdown-item
                    v-for="item in option"
                    :key="item.kind + item.id"
                    :command="item"
                    :class="{ 'is-selected': isAgentSelected(item) }"
                  >
                    {{ item.name }}<span class="dropdown-item-desc">{{ item.desc }}</span>
                  </el-dropdown-item>
                </template>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-popover placement="top-start" :width="260" trigger="click">
            <template #reference>
              <button class="composer-tool" type="button">
                <el-icon><MagicStick /></el-icon><span>技能 {{ chatStore.selectedSkills.length }}</span><el-icon><ArrowDown /></el-icon>
              </button>
            </template>
            <div class="picker-title">添加技能</div>
            <div class="picker-list">
              <button
                v-for="item in chatStore.skillOptions"
                :key="item.id"
                type="button"
                class="picker-item"
                :class="{ active: chatStore.selectedSkills.includes(item.id) }"
                @click="toggleSkill(item.id)"
              >
                <span><strong>{{ item.name }}</strong><small>{{ item.desc }}</small></span>
                <el-icon v-if="chatStore.selectedSkills.includes(item.id)"><Check /></el-icon>
                <el-icon v-else><Plus /></el-icon>
              </button>
            </div>
          </el-popover>

          <el-dropdown trigger="click" @command="chatStore.selectedModel = $event">
            <button class="composer-tool" type="button">
              <el-icon><Cpu /></el-icon><span>{{ chatStore.selectedModelName }}</span><el-icon><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="item in chatStore.modelOptions"
                  :key="item.id"
                  :command="item.id"
                  :class="{ 'is-selected': chatStore.selectedModel === item.id }"
                >
                  {{ item.name }}<span class="dropdown-item-desc">{{ item.desc }}</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <span v-if="currentProject" class="project-path-chip">
            <el-icon><FolderOpened /></el-icon>{{ currentProject.name }}
          </span>
        </div>

        <div class="composer">
          <el-input
            v-model="draft"
            type="textarea"
            :rows="2"
            resize="none"
            placeholder="输入任务，按 Enter 发送…"
            @keydown.enter.exact.prevent="handleSend"
          />
          <el-button
            class="send-btn"
            type="primary"
            circle
            :loading="chatStore.generating"
            :disabled="!draft.trim()"
            @click="handleSend"
          >
            <el-icon v-if="!chatStore.generating"><Promotion /></el-icon>
          </el-button>
        </div>
        <div class="composer-hint">Enter 发送 · Shift + Enter 换行 · 当前为演示数据，未接入 AgentScope API</div>
      </div>
    </section>

    <!-- 右侧：协同面板 -->
    <aside v-if="detailOpen" class="chat-panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">执行概览</div>
          <div class="panel-subtitle">当前会话的协同任务状态</div>
        </div>
        <el-button text circle @click="detailOpen = false"><el-icon><Close /></el-icon></el-button>
      </div>

      <div class="panel-section">
        <div class="section-label">智能体团队</div>
        <div class="team-grid">
          <div v-for="(member, index) in teamMembers" :key="index" class="team-item">
            <span class="team-avatar">{{ member.name.slice(0, 1) }}</span>
            <div><strong>{{ member.name }}</strong><small>{{ member.role }}</small></div>
          </div>
        </div>
      </div>

      <div class="panel-section">
        <div class="section-label">协同步骤</div>
        <div class="step-timeline">
          <div v-for="(step, index) in latestSteps" :key="index" class="timeline-item">
            <span class="timeline-dot" :class="statusTone(step.status)"></span>
            <div>
              <strong>{{ step.name }}</strong>
              <small>{{ step.detail }}</small>
            </div>
            <status-tag :text="step.status" />
          </div>
          <div v-if="!latestSteps.length" class="side-empty">发送消息后展示执行步骤</div>
        </div>
      </div>

      <div class="panel-section">
        <div class="section-label">任务队列</div>
        <div class="task-list">
          <div v-for="task in tasks" :key="task.id" class="task-item">
            <div class="task-item-head">
              <strong>{{ task.name }}</strong>
              <status-tag :text="task.status" />
            </div>
            <div class="task-item-meta">{{ task.agent }} · {{ task.start }}</div>
            <el-progress :percentage="task.progress" :stroke-width="6" :show-text="false" :color="progressColor(task.status)" />
          </div>
        </div>
      </div>
    </aside>

    <!-- 新建项目弹窗 -->
    <el-dialog v-model="projectDialogVisible" title="新建项目" width="460px">
      <div class="dialog-form">
        <label>项目名称</label>
        <el-input v-model="newProjectName" placeholder="例如：智能体平台调研" />
        <label>项目目录</label>
        <el-input v-model="newProjectDirectory" placeholder="/projects/your-project" />
        <p class="dialog-hint">项目目录用于组织该会话的工作空间文件，当前为演示字段。</p>
      </div>
      <template #footer>
        <el-button @click="projectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateProject">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { tasks } from '../data/mock'

/**
 * 对话页面
 * 参考 Agent-28 的 renderChat / renderComposer / renderProjectSidebar 实现三栏对话工作台
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export default {
  name: 'ChatView',

  data() {
    return {
      draft: '',
      detailOpen: true,
      archiveOpen: false,
      projectDialogVisible: false,
      newProjectName: '',
      newProjectDirectory: '',
      suggestions: [
        '调研三家主流智能体平台并输出对比报告',
        '分析本周异常任务并给出优化建议',
        '检索企业知识库中关于 MCP 的设计文档',
        '统计各模型调用量并生成趋势摘要'
      ],
      tasks,
      teamMembers: [
        { name: '主管智能体', role: '任务拆解与调度' },
        { name: '检索专家', role: '资料检索与整理' },
        { name: '分析专家', role: '能力矩阵构建' },
        { name: '撰写专家', role: '报告生成与校对' }
      ]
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
     * 当前会话
     * @returns {object|null} 会话
     */
    currentSession() {
      return this.chatStore.currentSession
    },

    /**
     * 当前项目
     * @returns {object|null} 项目
     */
    currentProject() {
      return this.chatStore.currentProject
    },

    /**
     * 当前项目 ID
     * @returns {string} 项目 ID
     */
    currentProjectId() {
      return this.currentProject?.id || ''
    },

    /**
     * 当前会话消息
     * @returns {Array} 消息列表
     */
    currentMessages() {
      return this.currentSession?.messages || []
    },

    /**
     * 按分组整理智能体选项
     * @returns {object} 分组映射
     */
    agentOptionGroups() {
      return this.chatStore.agentOptions.reduce((groups, item) => {
        ;(groups[item.group] = groups[item.group] || []).push(item)
        return groups
      }, {})
    },

    /**
     * 最近一条助手消息的执行步骤
     * @returns {Array} 步骤列表
     */
    latestSteps() {
      for (let i = this.currentMessages.length - 1; i >= 0; i -= 1) {
        if (this.currentMessages[i].steps?.length) return this.currentMessages[i].steps
      }
      return []
    }
  },

  watch: {
    'chatStore.activeSessionId'() {
      this.$nextTick(() => this.scrollToBottom())
    }
  },

  mounted() {
    this.scrollToBottom()
  },

  methods: {
    /**
     * 滚动消息列表到底部
     * @returns {void}
     */
    scrollToBottom() {
      const list = this.$refs.messageList
      if (list) list.scrollTop = list.scrollHeight
    },

    /**
     * 判断智能体是否被选中
     * @param {object} option 智能体选项
     * @returns {boolean} 是否选中
     */
    isAgentSelected(option) {
      const selected = this.chatStore.selectedAgent
      return selected.kind === option.kind && selected.id === option.id
    },

    /**
     * 选择智能体
     * @param {object} option 智能体选项
     * @returns {void}
     */
    handleAgentCommand(option) {
      this.chatStore.selectedAgent = { kind: option.kind, id: option.id }
    },

    /**
     * 切换技能选择
     * @param {string} id 技能 ID
     * @returns {void}
     */
    toggleSkill(id) {
      const list = this.chatStore.selectedSkills
      const index = list.indexOf(id)
      if (index === -1) list.push(id)
      else list.splice(index, 1)
    },

    /**
     * 状态映射到主题色
     * @param {string} status 状态文本
     * @returns {string} 色调名称
     */
    statusTone(status) {
      const map = { '已完成': 'green', '执行中': 'blue', '排队中': 'orange' }
      return map[status] || 'muted'
    },

    /**
     * 任务进度条颜色
     * @param {string} status 状态文本
     * @returns {string} 颜色值
     */
    progressColor(status) {
      const map = { '执行中': 'var(--accent)', '已完成': 'var(--green)', '排队中': 'var(--muted-2)', '异常': 'var(--red)' }
      return map[status] || 'var(--accent)'
    },

    /**
     * 新建对话
     * @returns {void}
     */
    handleNewChat() {
      this.chatStore.createSession(this.currentProjectId || null)
      this.draft = ''
    },

    /**
     * 项目菜单命令
     * @param {string} command 命令
     * @param {object} project 项目
     * @returns {void}
     */
    handleProjectCommand(command, project) {
      if (command === 'new') {
        this.chatStore.createSession(project.id)
        this.chatStore.activateSession(this.chatStore.activeSessionId)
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
    },

    /**
     * 点击建议提示词直接发送
     * @param {string} prompt 提示词
     * @returns {void}
     */
    sendPrompt(prompt) {
      this.draft = prompt
      this.handleSend()
    },

    /**
     * 发送消息并模拟智能体回复
     * @returns {void}
     */
    handleSend() {
      const text = this.draft.trim()
      if (!text || this.chatStore.generating) return

      this.chatStore.appendMessage('user', text)
      this.draft = ''
      this.chatStore.setGenerating(true)
      this.scrollToBottom()

      // 演示数据与交互效果：模拟 AgentScope 返回的执行过程
      setTimeout(() => {
        this.chatStore.appendMessage('assistant', '已收到任务。我将组建多智能体团队，按「目标拆解 → 资料检索 → 分析研判 → 结果汇总」四步执行，并把结果写入项目工作空间。', [
          { name: '主管智能体', detail: '拆解任务目标，分配子任务', status: '已完成' },
          { name: '检索专家', detail: '检索相关资料与项目文件', status: '执行中' },
          { name: '分析专家', detail: '构建分析维度与结论框架', status: '排队中' },
          { name: '撰写专家', detail: '汇总结果并生成报告', status: '排队中' }
        ])
        this.chatStore.setGenerating(false)
        this.$nextTick(() => this.scrollToBottom())
      }, 900)
    }
  }
}
</script>

<style lang="scss" scoped>
.chat-view {
  display: grid;
  grid-template-columns: 226px minmax(0, 1fr) 300px;
  gap: 12px;
  height: calc(100vh - 152px);
  min-height: 620px;
}

.chat-side,
.chat-main,
.chat-panel {
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.chat-side {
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

  &:nth-child(2n) { --project-bg: var(--green-soft); }
  &:nth-child(3n) { --project-bg: var(--blue-soft); }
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

  &.closed { transform: rotate(-90deg); }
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

  &:hover { background: var(--panel-soft); color: var(--text); }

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

  span { display: flex; align-items: center; gap: 6px; flex: 1; }
  small { padding: 1px 6px; border-radius: 999px; background: var(--panel-soft); }
  .closed { transform: rotate(-90deg); }
}

.chat-main {
  display: flex;
  flex-direction: column;
}

.chat-main-head {
  min-height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--line);
}

.chat-main-title {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  > .el-icon { color: var(--accent); font-size: 18px; }

  strong {
    display: block;
    font-size: calc(14px * var(--font-scale));
  }

  small {
    display: block;
    margin-top: 2px;
    color: var(--muted);
    font-size: calc(11px * var(--font-scale));
  }
}

.chat-main-actions { display: flex; gap: 4px; }

.messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.welcome {
  margin: auto;
  max-width: 440px;
  text-align: center;

  .welcome-mark {
    width: 52px;
    height: 52px;
    margin: 0 auto 16px;
    display: grid;
    place-items: center;
    border-radius: 16px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 24px;
  }

  h2 {
    margin: 0;
    font-size: calc(26px * var(--font-scale));
    letter-spacing: -0.04em;
  }

  p {
    margin: 8px 0 0;
    color: var(--muted);
    font-size: calc(12px * var(--font-scale));
    line-height: 1.7;
  }
}

.suggestions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 18px;
}

.suggestion {
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel-soft);
  color: var(--text);
  cursor: pointer;
  text-align: left;
  font-size: calc(11px * var(--font-scale));
  line-height: 1.5;

  &:hover {
    border-color: var(--accent);
    color: var(--accent);
    background: var(--accent-soft);
  }
}

.message {
  max-width: 86%;
  font-size: calc(12px * var(--font-scale));
  line-height: 1.7;

  &.user { align-self: flex-end; }
  &.assistant { align-self: flex-start; width: 100%; }
}

.user-bubble {
  padding: 10px 14px;
  border-radius: 15px 15px 4px 15px;
  background: var(--accent);
  color: var(--panel);
}

.msg-meta {
  margin-bottom: 5px;
  color: var(--muted);
  font-size: calc(10px * var(--font-scale));
}

.msg-body {
  padding: 12px 14px;
  border-radius: 4px 15px 15px 15px;
  background: var(--panel-soft);
  border: 1px solid var(--line);
}

.msg-steps {
  display: grid;
  gap: 6px;
  margin-top: 12px;
}

.msg-step {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--panel);

  .step-index {
    color: var(--muted-2);
    font-size: calc(11px * var(--font-scale));
    font-weight: 700;
  }

  .step-copy { flex: 1; min-width: 0; }
  strong { display: block; font-size: calc(12px * var(--font-scale)); }
  span { display: block; color: var(--muted); font-size: calc(11px * var(--font-scale)); }
}

.chat-input {
  padding: 12px;
  border-top: 1px solid var(--line);
}

.composer-tools {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.composer-tool {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 30px;
  padding: 5px 9px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--panel-soft);
  color: var(--text);
  cursor: pointer;
  font-size: calc(11px * var(--font-scale));
  white-space: nowrap;

  &:hover { border-color: var(--accent); color: var(--accent); }
}

.project-path-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));
}

.composer {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 8px 8px 8px 12px;
  border: 1px solid var(--line-strong);
  border-radius: 15px;
  background: var(--panel);

  :deep(.el-textarea__inner) {
    box-shadow: none;
    background: transparent;
    color: var(--text);
    font-size: calc(13px * var(--font-scale));
    line-height: 1.6;
  }
}

.send-btn {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  background: var(--accent);
  border-color: var(--accent);
}

.composer-hint {
  margin-top: 6px;
  color: var(--muted-2);
  font-size: calc(10px * var(--font-scale));
}

.chat-panel {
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

  .panel-title { font-size: calc(14px * var(--font-scale)); font-weight: 700; }
  .panel-subtitle { margin-top: 2px; color: var(--muted); font-size: calc(11px * var(--font-scale)); }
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

  strong { display: block; font-size: calc(12px * var(--font-scale)); }
  small { display: block; color: var(--muted); font-size: calc(10px * var(--font-scale)); }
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

  .timeline-dot.green { background: var(--green); }
  .timeline-dot.blue { background: var(--blue); }
  .timeline-dot.orange { background: var(--orange); }
  .timeline-dot.red { background: var(--red); }

  > div { flex: 1; min-width: 0; }
  strong { display: block; font-size: calc(12px * var(--font-scale)); }
  small { display: block; color: var(--muted); font-size: calc(10px * var(--font-scale)); }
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

.dialog-form {
  display: grid;
  gap: 8px;

  label { font-size: calc(12px * var(--font-scale)); font-weight: 650; }
  .dialog-hint { margin: 0; color: var(--muted); font-size: calc(11px * var(--font-scale)); }
}

.dropdown-group-title {
  padding: 8px 12px 4px;
  color: var(--muted);
  font-size: calc(10px * var(--font-scale));
  font-weight: 700;
  letter-spacing: 0.05em;
}

.dropdown-item-desc {
  margin-left: 8px;
  color: var(--muted);
  font-size: calc(10px * var(--font-scale));
}

.picker-title {
  margin-bottom: 8px;
  font-size: calc(13px * var(--font-scale));
  font-weight: 700;
}

.picker-list { display: grid; gap: 4px; }

.picker-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 9px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
  text-align: left;

  strong { display: block; font-size: calc(12px * var(--font-scale)); }
  small { display: block; color: var(--muted); font-size: calc(10px * var(--font-scale)); }
  &:hover { background: var(--panel-soft); }
  &.active { color: var(--accent); background: var(--accent-soft); }
}
</style>
