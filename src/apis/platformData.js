/**
 * 平台数据接入层
 *
 * 统一调用 src/apis/agentscope.js 中预置的 AgentScope 接口，并把不同服务体系
 * （Runtime v1.x / 2.0 智能体服务）的响应规范化为各管理页面所需的数据形状。
 * 扩展接口未启用、端点不可用或请求失败时，对应数据块返回 null，
 * 由页面回退到自身定义的默认展示数据，保证页面不会白屏。
 * 本文件只做「拉取 + 规范化」，不存放任何默认展示数据。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:03:53
 */
import {
  checkHealth,
  fetchAgents,
  fetchModels,
  fetchSchedules,
  fetchServiceMessages,
  fetchServiceSessions,
  fetchWorkspaceMcps,
  fetchWorkspaceSkills
} from '@/apis/agentscope'
import { isExtendedApiEnabled } from '@/apis'

/**
 * 常见英文状态到页面中文状态的映射，未命中时保留原值
 */
const STATUS_MAP = {
  running: '运行中',
  active: '运行中',
  healthy: '运行中',
  debugging: '调试中',
  enabled: '可用',
  available: '可用',
  ok: '可用',
  idle: '空闲',
  pending: '排队中',
  queued: '排队中',
  waiting: '排队中',
  completed: '已完成',
  finished: '已完成',
  success: '已完成',
  failed: '异常',
  error: '异常',
  degraded: '降级',
  paused: '已暂停',
  stopped: '已停止',
  disabled: '已停用'
}

/**
 * 空结果：接口未启用时所有数据块均为 null
 * @param {boolean} enabled 扩展接口是否启用
 * @returns {object} 全空结果
 */
function emptyResult(enabled) {
  return {
    enabled,
    agents: null,
    skills: null,
    mcps: null,
    models: null,
    tasks: null,
    sessions: null,
    health: null,
    errors: []
  }
}

/**
 * 从各种常见的分页/包装响应中提取数组
 * @param {*} value 接口响应
 * @returns {Array} 数据数组
 */
function asArray(value) {
  if (Array.isArray(value)) return value
  if (!value || typeof value !== 'object') return []
  const keys = [
    'data', 'items', 'results', 'list', 'records', 'rows',
    'agents', 'models', 'skills', 'mcps', 'sessions', 'schedules', 'tasks', 'messages'
  ]
  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key]
  }
  // 兼容 { data: { items: [] } } 这类双层包装
  if (value.data && typeof value.data === 'object') {
    for (const key of keys) {
      if (Array.isArray(value.data[key])) return value.data[key]
    }
  }
  return []
}

/**
 * 按候选键顺序读取第一个非空值
 * @param {object} row 数据行
 * @param {Array<string>} keys 候选键
 * @param {*} fallback 兜底值
 * @returns {*} 读取结果
 */
function pick(row, keys, fallback = '') {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== undefined && value !== null && value !== '') return value
  }
  return fallback
}

/**
 * 把任意值转为可展示文本
 * @param {*} value 原值
 * @returns {string} 文本
 */
function toText(value) {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) {
    return value
      .map(item => (item && typeof item === 'object' ? toText(item.text ?? item.content ?? item.name) : String(item)))
      .filter(Boolean)
      .join('、')
  }
  if (typeof value === 'object') {
    return toText(value.text ?? value.content ?? value.name ?? value.value ?? '')
  }
  return String(value)
}

/**
 * 把字段转为 ID 列表，兼容数组与逗号分隔字符串
 * @param {*} value 原值
 * @returns {Array<string>} ID 列表
 */
function toIdList(value) {
  if (Array.isArray(value)) {
    return value.map(item => (item && typeof item === 'object' ? toText(item.id ?? item.name ?? item) : String(item)))
  }
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map(item => item.trim()).filter(Boolean)
  }
  return []
}

/**
 * 把数值或带百分号的字符串转为进度整数
 * @param {*} value 原值
 * @returns {number} 进度
 */
function toProgress(value) {
  const number = Number.parseInt(String(value).replace('%', ''), 10)
  return Number.isNaN(number) ? 0 : Math.min(100, Math.max(0, number))
}

/**
 * 把 ISO 时间或时间戳格式化为「MM-DD HH:mm」，其余原样返回
 * @param {*} value 时间值
 * @returns {string} 展示文本
 */
function formatTime(value) {
  if (!value) return ''
  const raw = String(value)
  if (!/^\d{4}-\d{2}-\d{2}/.test(raw) && !/^\d{10,13}$/.test(raw)) return raw
  const date = new Date(/^\d{10,13}$/.test(raw) ? Number(raw.length === 10 ? raw * 1000 : raw) : raw)
  if (Number.isNaN(date.getTime())) return raw
  const pad = number => String(number).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * 规范化状态值，兼容布尔与英文状态
 * @param {*} value 原值
 * @returns {string} 中文状态
 */
function normalizeStatus(value) {
  if (value === true) return '可用'
  if (value === false) return '已停用'
  if (value === undefined || value === null || value === '') return '未知'
  const text = String(value)
  return STATUS_MAP[text.toLowerCase()] || text
}

/**
 * 规范化消息列表
 * @param {*} value 消息原始数据
 * @returns {Array} 消息列表
 */
function normalizeMessages(value) {
  return asArray(value).map(item => {
    const rawRole = String(pick(item, ['role', 'type', 'sender'], 'assistant')).toLowerCase()
    const role = ['user', 'human', 'human_message'].includes(rawRole) ? 'user' : 'assistant'
    const content = item?.content ?? item?.text ?? item?.message ?? item?.delta ?? ''
    return { role, text: toText(content), steps: [], time: formatTime(pick(item, ['time', 'created_at', 'timestamp'], '')) }
  })
}

/**
 * 各数据块的行规范化器
 * 候选键覆盖 AgentScope 2.0 常见的 snake_case / camelCase 字段，
 * 缺失字段给出可展示的兜底值，避免真实接口字段差异导致表格空白。
 */
const NORMALIZERS = {
  agents: (row, index) => {
    const name = toText(pick(row, ['name', 'agent_name', 'title', 'id'], `智能体 ${index + 1}`))
    return {
      id: toText(pick(row, ['id', 'agent_id', 'agentId'], name)),
      name,
      role: toText(pick(row, ['role', 'type', 'category'], '未分类')),
      model: toText(pick(row, ['model', 'model_id', 'modelId', 'model_name'], '—')),
      skillIds: toIdList(row?.skill_ids ?? row?.skillIds ?? row?.skills),
      mcpIds: toIdList(row?.mcp_ids ?? row?.mcpIds ?? row?.mcps),
      status: normalizeStatus(pick(row, ['status', 'state'], '运行中')),
      success: toText(pick(row, ['success', 'success_rate', 'successRate'], '—'))
    }
  },
  skills: (row, index) => ({
    id: toText(pick(row, ['id', 'skill_id', 'name'], `skill-${index + 1}`)),
    name: toText(pick(row, ['name', 'skill_name', 'title'], `Skill ${index + 1}`)),
    desc: toText(pick(row, ['desc', 'description', 'intro'], '')),
    category: toText(pick(row, ['category', 'type'], '未分类')),
    version: toText(pick(row, ['version'], '—')),
    status: normalizeStatus(pick(row, ['status', 'state'], '运行中')),
    calls: toText(pick(row, ['calls', 'call_count', 'invocations'], '—')),
    success: toText(pick(row, ['success', 'success_rate'], '—')),
    latency: toText(pick(row, ['latency', 'avg_latency'], '—')),
    owner: toText(pick(row, ['owner', 'creator'], '—')),
    updated: formatTime(pick(row, ['updated', 'updated_at', 'created_at'], ''))
  }),
  mcps: (row, index) => ({
    id: toText(pick(row, ['id', 'name'], `mcp-${index + 1}`)),
    name: toText(pick(row, ['name', 'mcp_name', 'title'], `MCP ${index + 1}`)),
    desc: toText(pick(row, ['desc', 'description'], '')),
    category: toText(pick(row, ['category', 'type'], '未分类')),
    transport: toText(pick(row, ['transport', 'protocol', 'type'], '—')),
    endpoint: toText(pick(row, ['endpoint', 'url', 'command', 'address'], '—')),
    tools: toText(pick(row, ['tools', 'tool_count', 'toolCount'], '—')),
    auth: toText(pick(row, ['auth', 'auth_type'], '—')),
    status: normalizeStatus(pick(row, ['status', 'state'], '运行中')),
    success: toText(pick(row, ['success', 'success_rate'], '—')),
    latency: toText(pick(row, ['latency'], '—')),
    owner: toText(pick(row, ['owner'], '—'))
  }),
  models: (row, index) => {
    const name = toText(pick(row, ['name', 'model_name', 'model', 'id'], `模型 ${index + 1}`))
    return {
      id: toText(pick(row, ['id', 'model_id', 'modelId'], name)),
      name,
      provider: toText(pick(row, ['provider', 'provider_name', 'vendor'], '未分类')),
      modality: toText(pick(row, ['modality', 'modalities', 'input_types'], '文本')),
      context: toText(pick(row, ['context', 'context_length', 'context_window', 'max_tokens'], '—')),
      limit: toText(pick(row, ['limit', 'rate_limit', 'rpm'], '—')),
      status: normalizeStatus(pick(row, ['status', 'state'], '可用')),
      calls: toText(pick(row, ['calls', 'call_count'], '—')),
      latency: toText(pick(row, ['latency'], '—')),
      intro: toText(pick(row, ['intro', 'description', 'desc'], ''))
    }
  },
  tasks: (row, index) => ({
    id: toText(pick(row, ['id', 'schedule_id', 'task_id', 'session_id'], `TASK-${index + 1}`)),
    name: toText(pick(row, ['name', 'title', 'task_name'], `任务 ${index + 1}`)),
    agent: toText(pick(row, ['agent', 'agent_name', 'agent_id', 'session_id'], '—')),
    mode: toText(pick(row, ['mode', 'type', 'schedule_type'], 'single')),
    status: normalizeStatus(pick(row, ['status', 'state', 'enabled'], '排队中')),
    progress: toProgress(pick(row, ['progress', 'percent'], 0)),
    start: formatTime(pick(row, ['start', 'start_time', 'created_at', 'last_run'], '')),
    duration: toText(pick(row, ['duration', 'elapsed'], '--'))
  }),
  sessions: (row, index) => {
    // AgentScope 2.x 的 ListSessionsResponse 每项为 SessionView，真实记录嵌套在 session 字段
    const record = row?.session && typeof row.session === 'object' ? row.session : row
    const config = record?.config && typeof record.config === 'object' ? record.config : {}
    const id = toText(pick(record, ['id', 'session_id', 'sessionId'], `session-${index + 1}`))
    return {
      id,
      remoteSessionId: id,
      agentId: toText(pick(record, ['agent_id', 'agentId'], '')),
      title: toText(pick(config, ['name'])) || toText(pick(record, ['title', 'name', 'session_name'], `会话 ${index + 1}`)),
      time: formatTime(pick(record, ['updated_at', 'created_at', 'time'], '')),
      projectId: toText(pick(row, ['project_id', 'projectId'], '')) || null,
      archived: Boolean(row?.archived ?? row?.is_archived ?? false),
      mode: record?.team_id ? 'multi' : toText(pick(row, ['mode', 'type'], 'single')),
      status: toText(pick(row, ['status'], 'idle')),
      messages: normalizeMessages(row?.messages ?? row?.history ?? [])
    }
  }
}

/**
 * 规范化单个数据块；响应无效时返回 null，让页面保留默认数据
 * @param {string} kind 数据块键名
 * @param {*} response 接口原始响应
 * @returns {Array|null} 规范化后的数组
 */
function normalizeList(kind, response) {
  if (response === null || response === undefined) return null
  const rows = asArray(response)
  if (!rows.length && !Array.isArray(response)) return null
  const normalizer = NORMALIZERS[kind]
  return rows.map((row, index) => normalizer(row, index))
}

/**
 * 安全调用：接口异常时记录错误并返回 null，不影响其它数据块
 * @param {Function} factory 请求函数
 * @param {Array} errors 错误收集数组
 * @returns {Promise<*>} 响应或 null
 */
async function safeCall(factory, errors) {
  try {
    return await factory()
  } catch (error) {
    errors.push(error?.message || String(error))
    return null
  }
}

// 同一会话内复用上次成功的结果，避免多个页面重复请求同一批端点
let cachedResult = null

/**
 * 拉取平台数据
 * 关闭扩展接口时直接返回空结果，不发起任何请求；
 * 开启后并发拉取全部已知列表接口，并逐块规范化。
 * @param {object} options 选项
 * @param {boolean} options.force 是否忽略缓存强制刷新
 * @returns {Promise<object>} 各数据块，null 表示该块不可用
 */
export async function loadPlatformData(options = {}) {
  if (!isExtendedApiEnabled()) return emptyResult(false)
  if (cachedResult && !options.force) return cachedResult

  const errors = []
  const [agents, skills, mcps, models, tasks, sessions, health] = await Promise.all([
    safeCall(() => fetchAgents(), errors),
    safeCall(() => fetchWorkspaceSkills(), errors),
    safeCall(() => fetchWorkspaceMcps(), errors),
    safeCall(() => fetchModels(), errors),
    safeCall(() => fetchSchedules(), errors),
    safeCall(() => fetchServiceSessions(), errors),
    safeCall(() => checkHealth(), errors)
  ])

  cachedResult = {
    enabled: true,
    agents: normalizeList('agents', agents),
    skills: normalizeList('skills', skills),
    mcps: normalizeList('mcps', mcps),
    models: normalizeList('models', models),
    tasks: normalizeList('tasks', tasks),
    sessions: normalizeList('sessions', sessions),
    health,
    errors
  }
  return cachedResult
}

/**
 * 拉取指定会话的历史消息
 * @param {string} sessionId 会话 ID
 * @returns {Promise<Array|null>} 消息列表，不可用时返回 null
 */
export async function loadSessionMessages(sessionId) {
  if (!isExtendedApiEnabled() || !sessionId) return null
  const response = await safeCall(() => fetchServiceMessages(sessionId), [])
  if (response === null || response === undefined) return null
  return normalizeMessages(response)
}

/**
 * 清除平台数据缓存，供刷新按钮或配置变更后强制重新拉取
 * @returns {void}
 */
export function clearPlatformDataCache() {
  cachedResult = null
}
