/**
 * AG-UI 协议流式客户端
 * 负责构造 RunAgentInput、发起 POST 请求并解析 SSE 事件流
 * 将事件标准化为统一结构，供对话 store 渲染文本增量与工具调用过程
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:17:32
 */
import { getAguiUrl, getHeaders, getRequestTimeout } from '@/apis'

/**
 * 生成带前缀的唯一 ID
 * @param {string} prefix ID 前缀
 * @returns {string} 唯一 ID
 */
export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * 构造 AG-UI RunAgentInput 请求体
 * @param {object} options 构造参数
 * @param {string} options.text 本轮用户输入
 * @param {string} options.threadId 会话线程 ID（对应前端会话 ID）
 * @param {Array} options.history 历史消息（role/text）
 * @param {object} options.selection 选中的智能体/技能/模型
 * @returns {object} RunAgentInput
 */
export function buildRunAgentInput(options) {
  const { text, threadId, history = [], selection = {} } = options
  const messages = history
    .filter(item => item && item.text)
    .map(item => ({
      id: item.id || createId('msg'),
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: item.text
    }))
  messages.push({ id: createId('msg'), role: 'user', content: text })

  return {
    threadId,
    runId: createId('run'),
    parentRunId: '',
    state: {},
    messages,
    tools: [],
    context: [],
    forwardedProps: {
      // 将输入框所选资源透传给后端，便于按智能体/技能/模型路由
      agent: selection.agent || null,
      skillIds: selection.skillIds || [],
      model: selection.model || ''
    }
  }
}

/**
 * 标准化单个 SSE 事件
 * 兼容大小写（RUN_STARTED / run_started）与下划线/驼峰字段
 * @param {object} raw 原始事件对象
 * @returns {object|null} 标准化事件，未知事件返回 null
 */
export function normalizeEvent(raw) {
  if (!raw || typeof raw !== 'object') return null

  const type = String(raw.type || '').toUpperCase()
  const messageId = raw.message_id || raw.messageId || ''
  const toolCallId = raw.tool_call_id || raw.toolCallId || ''

  switch (type) {
    case 'RUN_STARTED':
      return { type, threadId: raw.thread_id || raw.threadId || '', runId: raw.run_id || raw.runId || '' }
    case 'TEXT_MESSAGE_START':
      return { type, messageId, role: raw.role || 'assistant' }
    case 'TEXT_MESSAGE_CONTENT':
      return { type, messageId, delta: raw.delta || '' }
    case 'TEXT_MESSAGE_END':
      return { type, messageId }
    case 'TOOL_CALL_START':
      return {
        type,
        toolCallId,
        toolCallName: raw.tool_call_name || raw.toolCallName || '工具调用',
        messageId
      }
    case 'TOOL_CALL_ARGS':
      return { type, toolCallId, delta: raw.delta || '' }
    case 'TOOL_CALL_END':
      return { type, toolCallId }
    case 'TOOL_CALL_RESULT':
      return { type, toolCallId, messageId, content: raw.content || '' }
    case 'RUN_FINISHED':
      return { type, threadId: raw.thread_id || raw.threadId || '', runId: raw.run_id || raw.runId || '' }
    case 'RUN_ERROR':
      return {
        type,
        runId: raw.run_id || raw.runId || '',
        message: raw.message || 'AgentScope 运行出错',
        code: raw.code || ''
      }
    default:
      return { type: 'RAW', raw }
  }
}

/**
 * 流式调用 AG-UI 接口
 * 通过 onEvent 回调逐个推送标准化事件，遇到 [DONE] 或流结束自动停止
 * @param {object} payload RunAgentInput 请求体
 * @param {object} options 调用选项
 * @param {Function} options.onEvent 事件回调
 * @param {AbortSignal} options.signal 外部中止信号
 * @returns {Promise<void>} 流结束
 */
export function streamAguiChat(payload, options = {}) {
  const { onEvent, signal } = options
  const controller = new AbortController()

  // 外部中止信号透传
  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  // 超时保护
  const timer = setTimeout(() => controller.abort(), getRequestTimeout())

  return fetch(getAguiUrl(), {
    method: 'POST',
    headers: getHeaders('text/event-stream, application/json'),
    body: JSON.stringify(payload),
    signal: controller.signal
  }).then(async response => {
    if (!response.ok) {
      let detail = ''
      try {
        detail = await response.text()
      } catch (error) {
        detail = ''
      }
      throw new Error(`AgentScope 接口返回 ${response.status}${detail ? `：${detail.slice(0, 200)}` : ''}`)
    }
    if (!response.body) throw new Error('AgentScope 接口未返回可读取的流式响应')

    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''

    // 处理一行 data: 数据
    const handleLine = line => {
      const text = line.trim()
      if (!text || !text.startsWith('data:')) return
      const data = text.slice(5).trim()
      if (!data || data === '[DONE]') return
      let raw
      try {
        raw = JSON.parse(data)
      } catch (error) {
        return // 忽略半截 JSON / 心跳帧
      }
      const event = normalizeEvent(raw)
      if (event && typeof onEvent === 'function') onEvent(event)
    }

    // 按行读取，跨 chunk 的半行内容缓存到下一次处理
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let index = buffer.indexOf('\n')
      while (index !== -1) {
        handleLine(buffer.slice(0, index))
        buffer = buffer.slice(index + 1)
        index = buffer.indexOf('\n')
      }
    }
    if (buffer.trim()) handleLine(buffer)
  }).finally(() => clearTimeout(timer))
}
