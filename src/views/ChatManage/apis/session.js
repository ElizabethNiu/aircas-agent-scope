/**
 * 会话管理 REST 适配层
 * 后端会话/项目/消息历史接口尚在开发，此处预留统一调用入口
 * 当前未配置接口前缀时返回空结果，由 store 回退到本地 mock 数据
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:17:32
 */
import { getHeaders, getRequestTimeout, getSessionApiUrl, isSessionApiEnabled } from '@/apis'

/**
 * 统一请求封装
 * 接口未启用时返回 null，不发起任何请求
 * @param {string} path 接口路径
 * @param {object} options 请求选项
 * @returns {Promise<*>} 响应数据或 null
 */
async function request(path, options = {}) {
  if (!isSessionApiEnabled()) return null
  const { method = 'GET', body, signal } = options
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), getRequestTimeout())
  if (signal) signal.addEventListener('abort', () => controller.abort(), { once: true })

  try {
    const response = await fetch(getSessionApiUrl(path), {
      method,
      headers: getHeaders(),
      body: body == null ? undefined : JSON.stringify(body),
      signal: controller.signal
    })
    if (!response.ok) throw new Error(`会话接口 ${method} ${path} 返回 ${response.status}`)
    if (response.status === 204) return true
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 获取项目列表
 * @returns {Promise<Array|null>} 项目列表，未启用接口时返回 null
 */
export function fetchProjects() {
  return request('/projects')
}

/**
 * 获取会话列表
 * @param {string} projectId 项目 ID（可选）
 * @returns {Promise<Array|null>} 会话列表，未启用接口时返回 null
 */
export function fetchSessions(projectId) {
  const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''
  return request(`/sessions${query}`)
}

/**
 * 获取会话消息历史
 * @param {string} sessionId 会话 ID
 * @returns {Promise<Array|null>} 消息列表，未启用接口时返回 null
 */
export function fetchMessages(sessionId) {
  return request(`/sessions/${encodeURIComponent(sessionId)}/messages`)
}

/**
 * 创建会话
 * @param {object} payload 会话信息
 * @returns {Promise<object|null>} 新会话，未启用接口时返回 null
 */
export function createSession(payload) {
  return request('/sessions', { method: 'POST', body: payload })
}

/**
 * 更新会话（归档、改名等）
 * @param {string} sessionId 会话 ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用接口时返回 null
 */
export function updateSession(sessionId, payload) {
  return request(`/sessions/${encodeURIComponent(sessionId)}`, { method: 'PATCH', body: payload })
}

/**
 * 删除会话
 * @param {string} sessionId 会话 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用接口时返回 null
 */
export function deleteSession(sessionId) {
  return request(`/sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' })
}
