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
 * 构造公共请求头
 * @param {string} accept 可接受的响应类型，默认 JSON
 * @returns {object} 请求头对象
 */
export function getHeaders(accept = 'application/json') {
  const headers = {
    'Content-Type': 'application/json',
    Accept: accept
  }
  const token = window.__AGENTSCOPE_CONFIG__?.token
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}
