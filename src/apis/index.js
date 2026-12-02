/**
 * 全局 API 通用能力入口
 * 不定义或导出全局配置对象；所有配置值唯一来源于 public/config/index.js。
 * 本文件只提供配置读取、接口地址拼接、请求超时与鉴权头等跨页面通用能力。
 * 页面专属接口仍放在各业务模块的 apis 目录下。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 15:14:00
 */

// 去除地址末尾斜杠，避免拼接出双斜杠
function trimSlash(url) {
  return (url || '').replace(/\/+$/, '')
}

/**
 * 读取 AgentScope 服务根地址
 * @returns {string} 服务根地址
 */
function getBaseUrl() {
  return trimSlash(window.__AGENTSCOPE_CONFIG__?.baseUrl)
}

/**
 * 是否启用真实 AG-UI 接口
 * 仅当模式为 agui 且配置了服务地址时生效
 * @returns {boolean} 是否启用
 */
export function isApiEnabled() {
  const config = window.__AGENTSCOPE_CONFIG__
  return config?.mode === 'agui' && !!getBaseUrl()
}

/**
 * 是否启用会话管理 REST 接口
 * @returns {boolean} 是否启用
 */
export function isSessionApiEnabled() {
  return isApiEnabled() && !!trimSlash(window.__AGENTSCOPE_CONFIG__?.sessionBaseUrl)
}

/**
 * 是否启用扩展 API
 * 扩展接口默认只预置不启用，需同时满足 agui 模式、配置服务地址与显式开启总开关
 * @returns {boolean} 是否启用
 */
export function isExtendedApiEnabled() {
  return isApiEnabled() && window.__AGENTSCOPE_CONFIG__?.extendedApiEnabled === true
}

/**
 * 读取当前用户标识（AgentScope 2.0 多租户）
 * @returns {string} 用户标识，未配置时为空串
 */
export function getUserId() {
  return window.__AGENTSCOPE_CONFIG__?.userId || ''
}

/**
 * 获取请求超时时间
 * @returns {number} 超时时间（毫秒）
 */
export function getRequestTimeout() {
  return Number(window.__AGENTSCOPE_CONFIG__?.timeout) || 60000
}

/**
 * 拼接 AG-UI 完整地址
 * @returns {string} 完整 URL
 */
export function getAguiUrl() {
  const path = window.__AGENTSCOPE_CONFIG__?.aguiPath || '/ag-ui'
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${getBaseUrl()}${normalizedPath}`
}

/**
 * 拼接会话管理接口完整地址
 * @param {string} path 接口路径
 * @returns {string} 完整 URL
 */
export function getSessionApiUrl(path) {
  const suffix = path.startsWith('/') ? path : `/${path}`
  const sessionBaseUrl = trimSlash(window.__AGENTSCOPE_CONFIG__?.sessionBaseUrl)
  return `${getBaseUrl()}${sessionBaseUrl}${suffix}`
}

/**
 * 读取预置端点路径并替换占位符
 * 占位符形如 {sessionId}，实参会做 URL 编码
 * @param {string} key 端点配置键
 * @param {object} params 占位符实参
 * @returns {string} 端点路径，未配置时返回空串
 */
export function getEndpointPath(key, params = {}) {
  const path = window.__AGENTSCOPE_CONFIG__?.endpoints?.[key]
  if (!path) return ''
  return String(path).replace(/\{(\w+)\}/g, (match, name) =>
    encodeURIComponent(String(params[name] ?? ''))
  )
}

/**
 * 拼接预置端点的完整地址
 * @param {string} key 端点配置键
 * @param {object} params 占位符实参
 * @returns {string} 完整 URL
 */
export function getEndpointUrl(key, params = {}) {
  return `${getBaseUrl()}${getEndpointPath(key, params)}`
}

/**
 * 判断某个预置端点是否可调用
 * @param {string} key 端点配置键
 * @returns {boolean} 是否可调用
 */
export function isEndpointEnabled(key) {
  return isExtendedApiEnabled() && !!getEndpointPath(key)
}

/**
 * 构造公共请求头
 * @param {string} accept 可接受的响应类型，默认 JSON
 * @returns {object} 请求头对象
 */
export function getHeaders(accept = 'application/json') {
  const headers = {
    'Content-Type': 'application/json',
    Accept: accept
  }
  const config = window.__AGENTSCOPE_CONFIG__
  const token = config?.token
  if (token) headers.Authorization = `Bearer ${token}`
  // AgentScope 2.0 智能体服务以 X-User-ID 区分租户
  const userId = config?.userId
  if (userId) headers['X-User-ID'] = userId
  return headers
}

/**
 * 通用 REST 请求：按端点键调用预置接口
 * 未启用扩展 API 或端点未配置时返回 null，不发起任何请求
 * @param {string} key 端点配置键
 * @param {object} options 请求选项
 * @param {object} options.params 路径占位符实参
 * @param {string} options.method HTTP 方法，默认 GET
 * @param {object} options.body JSON 请求体
 * @param {object} options.query URL 查询参数
 * @param {AbortSignal} options.signal 外部中止信号
 * @param {string} options.accept Accept 请求头
 * @returns {Promise<*>} 响应数据，未启用时返回 null
 */
export async function requestEndpoint(key, options = {}) {
  if (!isEndpointEnabled(key)) return null
  const { params = {}, method = 'GET', body, query, signal, accept } = options
  const path = getEndpointPath(key, params)
  const search = query ? `?${new URLSearchParams(query).toString()}` : ''
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), getRequestTimeout())

  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  try {
    const response = await fetch(`${getBaseUrl()}${path}${search}`, {
      method,
      headers: getHeaders(accept),
      body: body == null ? undefined : JSON.stringify(body),
      signal: controller.signal
    })
    if (!response.ok) {
      let detail = ''
      try {
        detail = await response.text()
      } catch {
        detail = ''
      }
      throw new Error(
        `AgentScope 接口 ${method} ${path} 返回 ${response.status}${detail ? `：${detail.slice(0, 200)}` : ''}`
      )
    }
    if (response.status === 204) return true
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}
