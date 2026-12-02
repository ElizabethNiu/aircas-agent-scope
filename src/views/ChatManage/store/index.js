import { defineStore } from 'pinia'
import {
  projects,
  sessions,
  tasks,
  agents,
  skills,
  models,
  orchestrations,
} from '@/data/mock'
import {
  isApiEnabled,
  isSessionApiEnabled,
  buildRunAgentInput,
  streamAguiChat,
} from '@/views/ChatManage/apis'

/**
 * 对话管理页面状态模块
 * 管理项目、会话、消息、输入框所选资源与协同面板数据；
 * 发送消息支持 AG-UI 流式接口与演示数据回退
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:44:36
 */
export const useChatStore = defineStore('chat', {
  state() {
    return {
      // 项目列表
      projects: JSON.parse(JSON.stringify(projects)),
      // 会话映射
      sessions: JSON.parse(
        JSON.stringify(
          sessions.reduce((map, item) => {
            map[item.id] = item
            return map
          }, {}),
        ),
      ),
      // 当前会话 ID
      activeSessionId: 'session-current',
      // 输入框选中的智能体
      selectedAgent: { kind: 'multi', id: 'or-401' },
      // 输入框选中的技能 ID 列表
      selectedSkills: ['sk-101'],
      // 输入框选中的模型 ID
      selectedModel: 'md-505',
      // 是否正在生成回复
      generating: false,
      // AG-UI 流式请求中止控制器（切换会话时用于取消）
      streamController: null,
      // 最近一次请求的错误信息
      lastError: '',
      // 协同面板任务队列
      tasks: JSON.parse(JSON.stringify(tasks)),
      // 协同面板智能体团队
      teamMembers: [
        { name: '主管智能体', role: '任务拆解与调度' },
        { name: '检索专家', role: '资料检索与整理' },
        { name: '分析专家', role: '能力矩阵构建' },
        { name: '撰写专家', role: '报告生成与校对' },
      ],
    }
  },

  getters: {
    /**
     * 是否启用真实 AgentScope API
     * @returns {boolean} 启用状态
     */
    apiEnabled() {
      return isApiEnabled()
    },

    /**
     * 是否启用会话管理 REST 接口
     * @returns {boolean} 启用状态
     */
    sessionApiEnabled() {
      return isSessionApiEnabled()
    },

    /**
     * 当前会话
     * @returns {object|null} 当前会话对象
     */
    currentSession(state) {
      return (
        state.sessions[state.activeSessionId] ||
        Object.values(state.sessions)[0] ||
        null
      )
    },

    /**
     * 当前会话所属项目
     * @returns {object|null} 项目对象
     */
    currentProject() {
      const projectId = this.currentSession?.projectId
      return this.projects.find((item) => item.id === projectId) || null
    },

    /**
     * 按项目分组的会话（未归档）
     * @returns {Array} 分组结果
     */
    groupedSessions(state) {
      return this.projects.map((project) => ({
        project,
        sessions: Object.values(state.sessions).filter(
          (session) => session.projectId === project.id && !session.archived,
        ),
      }))
    },

    /**
     * 独立对话（无项目且未归档）
     * @returns {Array} 会话列表
     */
    standaloneSessions(state) {
      return Object.values(state.sessions).filter(
        (session) => !session.projectId && !session.archived,
      )
    },

    /**
     * 已归档对话
     * @returns {Array} 会话列表
     */
    archivedSessions(state) {
      return Object.values(state.sessions).filter((session) => session.archived)
    },

    /**
     * 可选智能体选项（自主构建 + 多智能体 + 单智能体）
     * @returns {Array} 选项列表
     */
    agentOptions() {
      return [
        {
          kind: 'auto',
          id: 'auto',
          name: '多智能体团队自主构建',
          desc: '根据任务目标自动组建团队',
          group: '自主构建',
        },
        ...orchestrations.map((item) => ({
          kind: 'multi',
          id: item.id,
          name: item.name,
          desc: `${item.agents} 个成员 · ${item.topology}`,
          group: '多智能体团队',
        })),
        ...agents.map((item) => ({
          kind: 'single',
          id: item.id,
          name: item.name,
          desc: item.role,
          group: '单智能体',
        })),
      ]
    },

    /**
     * 可选技能选项
     * @returns {Array} 选项列表
     */
    skillOptions() {
      return skills.map((item) => ({
        id: item.id,
        name: item.name,
        desc: item.category,
      }))
    },

    /**
     * 可选模型选项
     * @returns {Array} 选项列表
     */
    modelOptions() {
      return models.map((item) => ({
        id: item.id,
        name: item.name,
        desc: item.provider,
      }))
    },

    /**
     * 当前选中智能体名称
     * @returns {string} 名称
     */
    selectedAgentName() {
      const option = this.agentOptions.find(
        (item) =>
          item.kind === this.selectedAgent.kind &&
          item.id === this.selectedAgent.id,
      )
      return option ? option.name : '智能体'
    },

    /**
     * 当前选中模型名称
     * @returns {string} 名称
     */
    selectedModelName() {
      const model = models.find((item) => item.id === this.selectedModel)
      return model ? model.name : '模型'
    },

    /**
     * 最近一条助手消息的执行步骤
     * @returns {Array} 步骤列表
     */
    latestSteps() {
      const messages = this.currentSession?.messages || []
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        if (messages[i].steps?.length) return messages[i].steps
      }
      return []
    },
  },

  actions: {
    /**
     * 切换当前会话，同时取消正在进行的流式请求
     * @param {string} id 会话 ID
     * @returns {void}
     */
    activateSession(id) {
      if (this.sessions[id]) {
        this.cancelStream()
        this.activeSessionId = id
      }
    },

    /**
     * 取消正在进行的流式请求
     * @returns {void}
     */
    cancelStream() {
      if (this.streamController) {
        this.streamController.abort()
        this.streamController = null
      }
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
        mode:
          this.selectedAgent.kind === 'auto'
            ? 'multi'
            : this.selectedAgent.kind,
        messages: [],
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
        workspaceFiles: [],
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
      const project = this.projects.find((item) => item.id === projectId)
      if (project) project.expanded = project.expanded === false
    },

    /**
     * 追加一条消息到当前会话
     * @param {string} role 角色（user/assistant）
     * @param {string} text 文本
     * @param {Array} steps 执行步骤（可选）
     * @returns {object|null} 追加的消息对象，便于流式更新
     */
    appendMessage(role, text, steps = []) {
      const session = this.currentSession
      if (!session) return null
      const message = { role, text, steps, time: '刚刚' }
      session.messages.push(message)
      session.time = '刚刚'
      if (session.title === '新对话' && role === 'user') {
        session.title = text.length > 18 ? `${text.slice(0, 18)}…` : text
      }
      return message
    },

    /**
     * 设置生成状态
     * @param {boolean} value 是否生成中
     * @returns {void}
     */
    setGenerating(value) {
      this.generating = value
    },

    /**
     * 发送消息：根据配置走 AG-UI 流式接口或演示数据
     * @param {string} text 用户输入
     * @returns {Promise<void>} 发送完成
     */
    async sendMessage(text) {
      const content = (text || '').trim()
      if (!content || this.generating) return

      const session = this.currentSession
      if (!session) return

      this.lastError = ''
      this.appendMessage('user', content)
      // 先追加空的助手消息，流式事件实时填充内容
      const assistantMessage = this.appendMessage('assistant', '', [])
      this.setGenerating(true)

      if (this.apiEnabled) {
        await this.sendViaAgui(content, session, assistantMessage)
      } else {
        await this.sendViaMock(assistantMessage)
      }

      this.setGenerating(false)
      this.streamController = null
    },

    /**
     * 通过 AG-UI 接口发送消息并消费 SSE 事件流
     * @param {string} text 用户输入
     * @param {object} session 当前会话（发送时锁定，避免切换会话串消息）
     * @param {object} assistantMessage 待填充的助手消息
     * @returns {Promise<void>} 流结束
     */
    async sendViaAgui(text, session, assistantMessage) {
      const controller = new AbortController()
      this.streamController = controller
      let answer = ''
      const toolSteps = []
      const toolMap = {}

      const payload = buildRunAgentInput({
        text,
        threadId: session.id,
        history: session.messages
          .slice(0, -2)
          .map((item) => ({ role: item.role, text: item.text })),
        selection: {
          agent: this.selectedAgent,
          skillIds: this.selectedSkills,
          model: this.selectedModel,
        },
      })

      try {
        await streamAguiChat(payload, {
          signal: controller.signal,
          onEvent: (event) => {
            switch (event.type) {
              case 'TEXT_MESSAGE_CONTENT':
                answer += event.delta
                assistantMessage.text = answer
                break
              case 'TOOL_CALL_START': {
                const step = {
                  name: event.toolCallName,
                  detail: '工具调用中',
                  status: '执行中',
                }
                toolSteps.push(step)
                toolMap[event.toolCallId] = step
                assistantMessage.steps = [...toolSteps]
                break
              }
              case 'TOOL_CALL_ARGS': {
                const step = toolMap[event.toolCallId]
                if (step) step.detail = `参数：${event.delta.slice(0, 60)}`
                break
              }
              case 'TOOL_CALL_END': {
                const step = toolMap[event.toolCallId]
                if (step) step.status = '已完成'
                assistantMessage.steps = [...toolSteps]
                break
              }
              case 'TOOL_CALL_RESULT': {
                const step = toolMap[event.toolCallId]
                if (step) {
                  step.status = '已完成'
                  step.detail = this.formatToolResult(event.content)
                  assistantMessage.steps = [...toolSteps]
                }
                break
              }
              case 'RUN_ERROR':
                throw new Error(event.message || 'AgentScope 运行出错')
              default:
                break
            }
          },
        })
      } catch (error) {
        if (error.name === 'AbortError') {
          assistantMessage.text = answer
            ? `${answer}\n\n（已停止生成）`
            : '（已停止生成）'
        } else {
          this.lastError = error.message || '请求失败'
          assistantMessage.text = answer
            ? `${answer}\n\n请求中断：${this.lastError}`
            : `请求失败：${this.lastError}${this.sessionApiEnabled ? '' : '（请检查 public/config/index.js 中的 baseUrl 配置）'}`
        }
      }
    },

    /**
     * 演示模式：模拟多智能体分步回复
     * @param {object} assistantMessage 待填充的助手消息
     * @returns {Promise<void>} 完成
     */
    sendViaMock(assistantMessage) {
      return new Promise((resolve) => {
        setTimeout(() => {
          assistantMessage.text =
            '已收到任务。我将组建多智能体团队，按「目标拆解 → 资料检索 → 分析研判 → 结果汇总」四步执行，并把结果写入项目工作空间。'
          assistantMessage.steps = [
            {
              name: '主管智能体',
              detail: '拆解任务目标，分配子任务',
              status: '已完成',
            },
            {
              name: '检索专家',
              detail: '检索相关资料与项目文件',
              status: '执行中',
            },
            {
              name: '分析专家',
              detail: '构建分析维度与结论框架',
              status: '排队中',
            },
            {
              name: '撰写专家',
              detail: '汇总结果并生成报告',
              status: '排队中',
            },
          ]
          resolve()
        }, 900)
      })
    },

    /**
     * 格式化工具调用结果为简短描述
     * @param {string|Array} content 工具结果内容
     * @returns {string} 描述文本
     */
    formatToolResult(content) {
      let text = ''
      if (Array.isArray(content)) {
        text = content.map((item) => item.text || item.content || '').join(' ')
      } else if (typeof content === 'string') {
        try {
          const parsed = JSON.parse(content)
          text = Array.isArray(parsed)
            ? parsed.map((item) => item.text || item.content || '').join(' ')
            : String(parsed)
        } catch (error) {
          text = content
        }
      } else {
        text = String(content || '')
      }
      return text.length > 80 ? `${text.slice(0, 80)}…` : text || '工具调用完成'
    },
  },
})
