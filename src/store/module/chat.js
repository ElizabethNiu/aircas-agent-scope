import { defineStore } from 'pinia'
import { projects, sessions, agents, skills, models, orchestrations } from '../../data/mock'

/**
 * 对话状态模块
 * 管理项目、会话、消息与输入框所选资源，供对话页与项目管理页共享
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export const useChatStore = defineStore('chat', {
  state() {
    return {
      // 项目列表
      projects: JSON.parse(JSON.stringify(projects)),
      // 会话映射
      sessions: JSON.parse(JSON.stringify(sessions.reduce((map, item) => {
        map[item.id] = item
        return map
      }, {}))),
      // 当前会话 ID
      activeSessionId: 'session-current',
      // 输入框选中的智能体
      selectedAgent: { kind: 'multi', id: 'or-401' },
      // 输入框选中的技能 ID 列表
      selectedSkills: ['sk-101'],
      // 输入框选中的模型 ID
      selectedModel: 'md-505',
      // 是否正在生成回复
      generating: false
    }
  },

  getters: {
    /**
     * 当前会话
     * @returns {object|null} 当前会话对象
     */
    currentSession(state) {
      return state.sessions[state.activeSessionId] || Object.values(state.sessions)[0] || null
    },

    /**
     * 当前会话所属项目
     * @returns {object|null} 项目对象
     */
    currentProject() {
      const projectId = this.currentSession?.projectId
      return this.projects.find(item => item.id === projectId) || null
    },

    /**
     * 按项目分组的会话（未归档）
     * @returns {Array} 分组结果
     */
    groupedSessions(state) {
      return this.projects.map(project => ({
        project,
        sessions: Object.values(state.sessions).filter(session =>
          session.projectId === project.id && !session.archived
        )
      }))
    },

    /**
     * 独立对话（无项目且未归档）
     * @returns {Array} 会话列表
     */
    standaloneSessions(state) {
      return Object.values(state.sessions).filter(session => !session.projectId && !session.archived)
    },

    /**
     * 已归档对话
     * @returns {Array} 会话列表
     */
    archivedSessions(state) {
      return Object.values(state.sessions).filter(session => session.archived)
    },

    /**
     * 可选智能体选项（自主构建 + 多智能体 + 单智能体）
     * @returns {Array} 选项列表
     */
    agentOptions() {
      return [
        { kind: 'auto', id: 'auto', name: '多智能体团队自主构建', desc: '根据任务目标自动组建团队', group: '自主构建' },
        ...orchestrations.map(item => ({ kind: 'multi', id: item.id, name: item.name, desc: `${item.agents} 个成员 · ${item.topology}`, group: '多智能体团队' })),
        ...agents.map(item => ({ kind: 'single', id: item.id, name: item.name, desc: item.role, group: '单智能体' }))
      ]
    },

    /**
     * 可选技能选项
     * @returns {Array} 选项列表
     */
    skillOptions() {
      return skills.map(item => ({ id: item.id, name: item.name, desc: item.category }))
    },

    /**
     * 可选模型选项
     * @returns {Array} 选项列表
     */
    modelOptions() {
      return models.map(item => ({ id: item.id, name: item.name, desc: item.provider }))
    },

    /**
     * 当前选中智能体名称
     * @returns {string} 名称
     */
    selectedAgentName() {
      const option = this.agentOptions.find(item => item.kind === this.selectedAgent.kind && item.id === this.selectedAgent.id)
      return option ? option.name : '智能体'
    },

    /**
     * 当前选中模型名称
     * @returns {string} 名称
     */
    selectedModelName() {
      const model = models.find(item => item.id === this.selectedModel)
      return model ? model.name : '模型'
    }
  },

  actions: {
    /**
     * 切换当前会话
     * @param {string} id 会话 ID
     * @returns {void}
     */
    activateSession(id) {
      if (this.sessions[id]) this.activeSessionId = id
    },

    /**
     * 新建会话
     * @param {string|null} projectId 所属项目 ID
     * @returns {string} 新会话 ID
     */
    createSession(projectId = null) {
      const id = `session-${Date.now()}`
      this.sessions[id] = {
        id,
        title: '新对话',
        time: '刚刚',
        projectId,
        archived: false,
        mode: this.selectedAgent.kind === 'auto' ? 'multi' : this.selectedAgent.kind,
        messages: []
      }
      this.activeSessionId = id
      return id
    },

    /**
     * 新建项目并创建一个所属会话
     * @param {string} name 项目名称
     * @param {string} directory 项目目录
     * @returns {string} 新项目 ID
     */
    createProject(name, directory) {
      const id = `project-${Date.now()}`
      this.projects.unshift({
        id,
        name,
        directory,
        description: '',
        updated: '刚刚',
        members: 1,
        expanded: true,
        workspaceFolders: [],
        workspaceFiles: []
      })
      this.createSession(id)
      return id
    },

    /**
     * 切换项目分组展开状态
     * @param {string} projectId 项目 ID
     * @returns {void}
     */
    toggleProject(projectId) {
      const project = this.projects.find(item => item.id === projectId)
      if (project) project.expanded = project.expanded === false
    },

    /**
     * 追加一条消息到当前会话
     * @param {string} role 角色（user/assistant）
     * @param {string} text 文本
     * @param {Array} steps 执行步骤（可选）
     * @returns {void}
     */
    appendMessage(role, text, steps = []) {
      const session = this.currentSession
      if (!session) return
      session.messages.push({ role, text, steps, time: '刚刚' })
      session.time = '刚刚'
      if (session.title === '新对话' && role === 'user') {
        session.title = text.length > 18 ? `${text.slice(0, 18)}…` : text
      }
    },

    /**
     * 设置生成状态
     * @param {boolean} value 是否生成中
     * @returns {void}
     */
    setGenerating(value) {
      this.generating = value
    }
  }
})
