/**
 * 通用 REST 请求实现
 *
 * 基于 axios 发起请求，替代原生 fetch，以规避 fetch 的已知问题：
 * 1. HTTP 4xx/5xx 不会自动抛错，需要逐处检查 response.ok；
 * 2. 超时需要手动创建 AbortController 并配合 setTimeout，清理不当易泄漏；
 * 3. 网络层失败只抛出笼统的 TypeError，缺少统一的状态码与响应体信息；
 * 4. 空响应体调用 response.json() 会抛错，204 需要额外分支处理；
 * 5. 缺少请求/响应拦截能力，无法统一处理鉴权刷新与错误归一化。
 *
 * 端点启用判断、占位符替换、请求头与超时仍复用 src/apis/index.js 的通用能力，
 * 本文件不定义任何配置对象；配置唯一来源为 public/config/index.js。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-03 10:20:00
 */
import axios from 'axios'
import {
  getEndpointPath,
  getEndpointUrl,
  getHeaders,
  getRequestTimeout,
  isEndpointEnabled
} from '@/apis'

/**
 * 把任意响应体转为可展示的错误详情文本
 * @param {*} data 响应体
 * @returns {string} 详情文本
 */
function describeResponseData(data) {
  if (data === undefined || data === null) return ''
  if (typeof data === 'string') return data
  try {
    return JSON.stringify(data)
  } catch {
    return String(data)
  }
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
  // path 仅用于错误信息展示，实际请求地址由 getEndpointUrl 统一拼接
  const path = getEndpointPath(key, params)
  const url = getEndpointUrl(key, params)

  try {
    const response = await axios.request({
      url,
      method,
      params: query,
      data: body,
      headers: getHeaders(accept),
      timeout: getRequestTimeout(),
      signal
    })
    if (response.status === 204) return true
    return response.data
  } catch (error) {
    // axios 取消请求时抛出 CanceledError，统一转为 AbortError，保持与原 fetch 实现一致
    if (axios.isCancel(error)) {
      const abortError = new Error('请求已取消')
      abortError.name = 'AbortError'
      throw abortError
    }
    if (error.response) {
      const detail = describeResponseData(error.response.data)
      throw new Error(
        `AgentScope 接口 ${method} ${path} 返回 ${error.response.status}${detail ? `：${detail.slice(0, 200)}` : ''}`
      )
    }
    throw new Error(`AgentScope 接口 ${method} ${path} 请求失败：${error.message || '网络错误'}`)
  }
}
