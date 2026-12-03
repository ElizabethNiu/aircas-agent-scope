import { defineStore } from 'pinia'
import {
  isExtendedApiEnabled,
  isSessionApiEnabled,
  getUserId,
  buildChatInput,
  streamSessionEvents,
  createServiceSession,
  triggerServiceChat,
  interruptServiceSession
} from '@/views/ChatManage/apis'
import {
  loadPlatformData as fetchPlatformData,
  loadSessionMessages
} from '@/apis/platformData'

/**
 * 对话模块默认展示数据
 * 集中在本页面模块内（不再依赖全局 data 目录），接口未启用或未返回对应数据块时展示；
 * 扩展接口启用后由 loadPlatformData action 按块拉取真实数据覆盖。
 */
const DEFAULT_PROJECTS = [
  {
    id: 'project-default',
    name: '智能体平台调研',
    directory: '/projects/agent-platform',
    description: '调研主流智能体平台的能力矩阵与架构设计',
    updated: '09-30 16:20',
    members: 4,
    expanded: true,
    workspaceFolders: ['reports', 'data'],
    workspaceFiles: [
      { path: 'README.md', type: 'file', language: 'markdown', content: '# 智能体平台调研\n\n## 目标\n对比主流平台在编排、记忆与工具调用上的差异。\n\n## 进度\n- [x] 资料收集\n- [ ] 能力矩阵输出' },
      { path: 'reports/对比报告.md', type: 'file', language: 'markdown', content: '# 平台能力对比\n\n| 平台 | 编排 | 记忆 | 工具 |\n| --- | --- | --- | --- |\n| AgentScope | 支持 | 支持 | MCP |' },
      { path: 'data/样本.json', type: 'file', language: 'json', content: '{\n  "samples": 128,\n  "categories": ["研发", "科研", "安全"]\n}' }
    ]
  },
  {
    id: 'project-satellite',
    name: '卫星事件查询展示',
    directory: '/projects/satellite-events',
    description: '高轨卫星碰撞、抵近与变轨事件的检索与展示',
    updated: '09-28 11:05',
    members: 3,
    expanded: true,
    workspaceFolders: ['reports'],
    workspaceFiles: [
      { path: 'README.md', type: 'file', language: 'markdown', content: '# 卫星事件查询展示\n\n面向高轨卫星的碰撞、抵近与变轨事件检索。' },
      { path: 'reports/事件周报.md', type: 'file', language: 'markdown', content: '# 事件周报\n\n本周共检索到 24 条事件，其中抵近事件 8 条。' }
    ]
  },
  {
    id: 'project-report',
    name: '经营分析报告',
    directory: '/projects/business-report',
    description: '基于多维数据生成周度经营分析报告',
    updated: '09-25 09:40',
    members: 2,
    expanded: false,
    workspaceFolders: [],
    workspaceFiles: [
      { path: 'report-outline.md', type: 'file', language: 'markdown', content: '# 报告大纲\n\n1. 核心指标\n2. 异常分析\n3. 下一步建议' }
    ]
  }
]

const DEFAULT_SESSIONS = [
  {
    id: 'session-current',
    title: '当前协同任务',
    time: '刚刚',
    projectId: 'project-default',
    archived: false,
    mode: 'multi',
    messages: [
      { role: 'user', text: '调研三家主流智能体平台，输出一份能力对比报告。' },
      { role: 'assistant', text: '已收到任务。我将组建一个多智能体团队，按「资料检索 → 能力拆解 → 对比矩阵 → 报告生成」四步执行，并把结果写入项目工作空间。', steps: [
        { name: '主管智能体', detail: '拆解任务目标，分配子任务', status: '已完成' },
        { name: '检索专家', detail: '检索三家平台的公开资料', status: '执行中' },
        { name: '分析专家', detail: '构建能力维度对比矩阵', status: '排队中' }
      ] }
    ]
  },
  {
    id: 'session-model',
    title: '平台注册模型查询',
    time: '09-16 10:18',
    projectId: null,
    archived: false,
    mode: 'single',
    messages: [
      { role: 'user', text: '列出当前平台已注册的模型及其上下文长度。' },
      { role: 'assistant', text: '已注册模型包括 GPT-6（800K）、GPT-5（400K）、Claude Sonnet（200K）、Qwen-Max（128K）与 DeepSeek-V3（128K）。' }
    ]
  },
  {
    id: 'session-skill',
    title: 'Skill 调用统计',
    time: '09-15 15:32',
    projectId: 'project-satellite',
    archived: false,
    mode: 'single',
    messages: [
      { role: 'user', text: '统计本周 Skill 的调用成功率。' },
      { role: 'assistant', text: '本周 Skill 平均成功率 98.6%，其中文档结构化解析调用量最高。' }
    ]
  },
  {
    id: 'session-archive',
    title: '旧版系统迁移方案',
    time: '09-08 17:20',
    projectId: null,
    archived: true,
    mode: 'multi',
    messages: []
  }
]

const DEFAULT_AGENTS = [
  { id: 'ag-301', name: '需求解析专家', role: '产品', model: 'GPT-6', skillIds: ['sk-101'], mcpIds: [], status: '运行中', success: '98.4%' },
  { id: 'ag-302', name: '数据库工程师', role: '开发', model: 'GPT-5', skillIds: ['sk-db-001'], mcpIds: ['mcp-db'], status: '运行中', success: '99.1%' },
  { id: 'ag-303', name: '报告撰写员', role: '内容', model: 'Qwen-Max', skillIds: ['sk-103'], mcpIds: [], status: '运行中', success: '97.8%' },
  { id: 'ag-304', name: '安全审查员', role: '安全', model: 'Claude Sonnet', skillIds: ['sk-104'], mcpIds: [], status: '调试中', success: '95.2%' }
]

const DEFAULT_ORCHESTRATIONS = [
  { id: 'or-401', name: '深度研究团队', category: '科研', mode: '主管-专家', agents: 4, topology: '分层协作', version: 'v2.3', status: '运行中', runs: '1,286', success: '97.6%', latency: '42s' },
  { id: 'or-402', name: '软件交付流水线', category: '开发', mode: '流水线', agents: 5, topology: '串并行', version: 'v1.9', status: '运行中', runs: '742', success: '96.3%', latency: '68s' },
  { id: 'or-403', name: '多源数据核验', category: '安全', mode: '辩论-裁决', agents: 3, topology: '扇入', version: 'v1.4', status: '调试中', runs: '438', success: '93.8%', latency: '31s' }
]

const DEFAULT_SKILLS = [
  { id: 'sk-101', name: '文档结构化解析', desc: '识别 PDF、Word 与图片中的结构化内容', category: '文件', version: 'v2.4.1', status: '运行中', calls: '12,860', success: '99.2%', latency: '1.2s', owner: '李昊', updated: '09-20 10:32' },
  { id: 'sk-102', name: '企业知识检索', desc: '面向企业知识库的混合检索与答案重排', category: '科研', version: 'v1.8.0', status: '运行中', calls: '8,432', success: '98.7%', latency: '820ms', owner: '周晓宁', updated: '09-19 18:20' },
  { id: 'sk-103', name: '数据分析报告', desc: '从表格数据生成洞察与可视化摘要', category: '开发', version: 'v3.1.2', status: '调试中', calls: '3,106', success: '94.8%', latency: '3.6s', owner: '陈宇', updated: '09-16 14:08' },
  { id: 'sk-104', name: '风险内容审查', desc: '识别敏感信息、越权请求与潜在合规风险', category: '安全', version: 'v1.3.5', status: '运行中', calls: '1,928', success: '97.4%', latency: '2.1s', owner: '赵明哲', updated: '09-12 09:41' },
  { id: 'sk-105', name: '数据库编程', desc: '连接关系型数据库并生成 SQL 查询', category: '开发', version: 'v1.2.0', status: '运行中', calls: '8,642', success: '99.1%', latency: '0.9s', owner: '陈曦', updated: '09-23 09:12' }
]

const DEFAULT_MODELS = [
  { id: 'md-505', name: 'GPT-6', provider: 'OpenAI', modality: '文本 / 图像', context: '800K', limit: '800 RPM', status: '可用', calls: '6,240', latency: '1.1s', intro: '旗舰模型，擅长长链路推理、工具编排与多模态理解。' },
  { id: 'md-501', name: 'GPT-5', provider: 'OpenAI', modality: '文本 / 图像', context: '400K', limit: '600 RPM', status: '可用', calls: '24,680', latency: '1.9s', intro: '兼顾推理质量与调用成本，适合中等复杂度节点。' },
  { id: 'md-502', name: 'Claude Sonnet', provider: 'Anthropic', modality: '文本 / 图像', context: '200K', limit: '400 RPM', status: '可用', calls: '18,420', latency: '2.1s', intro: '遵循指令能力强、输出风格克制，适合长文档归纳。' },
  { id: 'md-503', name: 'Qwen-Max', provider: 'DashScope', modality: '文本 / 图像', context: '128K', limit: '800 RPM', status: '可用', calls: '12,760', latency: '1.3s', intro: '中文语义理解与本地化表达表现突出。' },
  { id: 'md-504', name: 'DeepSeek-V3', provider: 'DeepSeek', modality: '文本', context: '128K', limit: '500 RPM', status: '降级', calls: '9,882', latency: '2.8s', intro: '代码与数学能力强，当前因供应商限流处于降级状态。' }
]

const DEFAULT_TASKS = [
  { id: 'TASK-8941', name: '竞品能力分析', agent: '深度研究团队', mode: 'multi', status: '执行中', progress: 72, start: '10:28:04', duration: '01:42' },
  { id: 'TASK-8938', name: '发布风险评估', agent: '研发协作智能体', mode: 'single', status: '已完成', progress: 100, start: '10:18:32', duration: '03:16' },
  { id: 'TASK-8936', name: '周度经营报告', agent: '经营分析团队', mode: 'multi', status: '排队中', progress: 8, start: '10:12:09', duration: '--' },
  { id: 'TASK-8930', name: '异常日志归因', agent: '运维助手', mode: 'single', status: '异常', progress: 46, start: '09:58:21', duration: '02:08' }
]

const DEFAULT_TEAM_MEMBERS = [
  { name: '主管智能体', role: '任务拆解与调度' },
  { name: '检索专家', role: '资料检索与整理' },
  { name: '分析专家', role: '能力矩阵构建' },
  { name: '撰写专家', role: '报告生成与校对' }
]

/**
 * 深拷贝默认数据，避免多个 store 实例共享引用
 * @param {*} value 原值
 * @returns {*} 副本
 */
function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

/**
 * 把会话数组转换为以 ID 为键的映射
 * @param {Array} list 会话列表
 * @returns {object} 会话映射
 */
function toSessionMap(list) {
  return list.reduce((map, item) => {
    map[item.id] = item
    return map
  }, {})
}

/**
 * 对话管理页面状态模块
 * 管理项目、会话、消息、输入框所选资源与协同面板数据；
 * 默认展示数据内聚在本模块，扩展接口启用后由真实平台数据覆盖，
 * 发送消息支持 AgentScope 2.x 原生协议（POST /chat + 会话 SSE）与演示回复回退
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:03:53
 */
export const useChatStore = defineStore('chat', {
  state() {
    return {
      // 项目列表（官方暂无项目端点，保留页面默认数据）
      projects: clone(DEFAULT_PROJECTS),
      // 会话映射
      sessions: toSessionMap(clone(DEFAULT_SESSIONS)),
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
      // 原生会话事件流中止控制器（切换会话时用于取消订阅）
      streamController: null,
      // 最近一次请求的错误信息
      lastError: '',
      // 协同面板任务队列
      tasks: clone(DEFAULT_TASKS),
      // 资源选项数据（可由真实接口覆盖）
      agents: clone(DEFAULT_AGENTS),
      skills: clone(DEFAULT_SKILLS),
      models: clone(DEFAULT_MODELS),
      orchestrations: clone(DEFAULT_ORCHESTRATIONS),
      // 协同面板智能体团队
      teamMembers: clone(DEFAULT_TEAM_MEMBERS),
      // 上次应用平台数据时的扩展接口状态（null 表示尚未加载过）
      // 用于在配置由关闭切为开启时重新加载，同时避免同模式下覆盖用户新建的会话
      platformMode: null,
      // 平台数据加载错误摘要
      platformError: ''
    }
  },

  getters: {
    /**
     * 是否启用真实 AgentScope 原生 API
     * 对话链路依赖 2.x 的 /chat 与 /sessions/{id}/stream，由扩展接口总开关统一控制
     * @returns {boolean} 启用状态
     */
    apiEnabled() {
      return isExtendedApiEnabled()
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
        ...this.orchestrations.map((item) => ({
          kind: 'multi',
          id: item.id,
          name: item.name,
          desc: `${item.agents} 个成员 · ${item.topology}`,
          group: '多智能体团队',
        })),
        ...this.agents.map((item) => ({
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
      return this.skills.map((item) => ({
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
      return this.models.map((item) => ({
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
      const model = this.models.find((item) => item.id === this.selectedModel)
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
     * 拉取真实平台数据并按数据块覆盖默认展示数据
     * 数据层自带缓存，多页面共享同一批请求；仅当接口模式发生变化时才重新应用，
     * 避免同一模式下反复覆盖用户在本地新建的会话
     * @returns {Promise<void>} 加载完成
     */
    async loadPlatformData() {
      const data = await fetchPlatformData()
      if (this.platformMode === data.enabled) return
      this.platformMode = data.enabled
      if (!data.enabled) return

      this.platformError = data.errors.length ? data.errors[0] : ''
      const incoming = {
        agents: data.agents,
        skills: data.skills,
        models: data.models,
        tasks: data.tasks,
      }
      Object.keys(incoming).forEach((key) => {
        if (incoming[key]) this[key] = incoming[key]
      })

      // 官方暂无项目与多智能体团队端点，这两块保留页面默认数据
      if (data.sessions) {
        this.sessions = toSessionMap(data.sessions)
        const firstId = Object.keys(this.sessions)[0]
        if (firstId) this.activeSessionId = firstId
      }
      this.normalizeSelection()
    },

    /**
     * 真实数据覆盖后修正选中项，避免选项指向已不存在的资源
     * @returns {void}
     */
    normalizeSelection() {
      const matchedAgent = this.agentOptions.some(
        (item) => item.kind === this.selectedAgent.kind && item.id === this.selectedAgent.id,
      )
      if (!matchedAgent) {
        const first = this.agentOptions.find((item) => item.kind !== 'auto')
        if (first) this.selectedAgent = { kind: first.kind, id: first.id }
      }
      if (!this.models.some((item) => item.id === this.selectedModel)) {
        this.selectedModel = this.models[0]?.id || ''
      }
      this.selectedSkills = this.selectedSkills.filter((id) =>
        this.skills.some((item) => item.id === id),
      )
    },

    /**
     * 拉取指定会话的历史消息（接口可用时）
     * @param {string} sessionId 会话 ID
     * @returns {Promise<void>} 加载完成
     */
    async loadSessionHistory(sessionId) {
      const session = this.sessions[sessionId]
      if (!session) return
      const messages = await loadSessionMessages(session.remoteSessionId || sessionId)
      if (messages) session.messages = messages
    },

    /**
     * 切换当前会话，同时取消正在进行的流式请求并尝试拉取历史消息
     * @param {string} id 会话 ID
     * @returns {void}
     */
    activateSession(id) {
      if (this.sessions[id]) {
        this.cancelStream()
        this.activeSessionId = id
        this.loadSessionHistory(id)
      }
    },

    /**
     * 取消正在进行的流式请求
     * @returns {void}
     */
    cancelStream() {
      if (!this.streamController) return
      this.streamController.abort()
      this.streamController = null
      // 原生服务端运行不会因前端断开订阅而停止，需显式调用中断接口
      const session = this.currentSession
      if (this.apiEnabled && session?.remoteSessionId) {
        interruptServiceSession(session.remoteSessionId).catch((error) => {
          this.lastError = error?.message || '中断会话失败'
        })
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
     * 发送消息：根据配置走 AG-UI 流式接口或演示回复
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
        await this.sendViaNative(content, session, assistantMessage)
      } else {
        await this.sendViaMock(assistantMessage)
      }

      this.setGenerating(false)
      this.streamController = null
    },

    /**
     * 解析原生 /chat 所需的 agent_id
     * 原生协议只接受单个智能体，多选团队与自主构建场景回退到资源列表首个智能体
     * @returns {string} 智能体 ID，无可用智能体时返回空串
     */
    resolveRemoteAgentId() {
      if (this.selectedAgent.kind === 'single') return this.selectedAgent.id
      return this.agents.find((item) => item.id)?.id || ''
    },

    /**
     * 通过 AgentScope 2.x 原生协议发送消息
     * 流程：确保远端会话存在 → POST /chat/ 触发运行 → 订阅会话 SSE 事件流
     * @param {string} text 用户输入
     * @param {object} session 当前会话（发送时锁定，避免切换会话串消息）
     * @param {object} assistantMessage 待填充的助手消息
     * @returns {Promise<void>} 流结束
     */
    async sendViaNative(text, session, assistantMessage) {
      const controller = new AbortController()
      this.streamController = controller
      let answer = ''
      let thinking = ''
      const toolSteps = []
      const toolMap = {}

      try {
        const agentId = this.resolveRemoteAgentId()
        if (!agentId) throw new Error('当前没有可用的智能体，请先创建或选择智能体')

        let remoteSessionId = session.remoteSessionId
        if (!remoteSessionId) {
          const created = await createServiceSession({
            agent_id: agentId,
            name: session.title === '新对话' ? text.slice(0, 30) : session.title,
          })
          remoteSessionId = created?.session_id || created?.id || ''
          if (!remoteSessionId) throw new Error('创建 AgentScope 会话失败')
          session.remoteSessionId = remoteSessionId
          session.agentId = agentId
        }

        await triggerServiceChat({
          agent_id: agentId,
          session_id: remoteSessionId,
          input: buildChatInput(text, getUserId()),
        })

        await streamSessionEvents(remoteSessionId, agentId, {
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
                if (step) step.detail = `参数：${String(event.delta).slice(0, 60)}`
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
              case 'THINKING': {
                thinking += event.delta
                const step = toolSteps.find((item) => item.name === '思考过程')
                if (step) {
                  step.detail = thinking.slice(-120)
                } else {
                  toolSteps.push({ name: '思考过程', detail: thinking.slice(-120), status: '执行中' })
                }
                assistantMessage.steps = [...toolSteps]
                break
              }
              case 'STEP': {
                toolSteps.push({ name: event.name, detail: event.detail, status: '已完成' })
                assistantMessage.steps = [...toolSteps]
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
            : `请求失败：${this.lastError}（请检查 public/config/index.js 中的 baseUrl 与 extendedApiEnabled 配置）`
        }
      }
    },

    /**
     * 演示回复：原生接口未启用时模拟多智能体分步回复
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
