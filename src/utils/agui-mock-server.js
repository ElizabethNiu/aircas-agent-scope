#!/usr/bin/env node
/**
 * 本地 AG-UI 联调桩服务（零依赖，仅使用 Node 内置模块）
 *
 * 两种工作模式：
 * 1. 本地模拟（默认）：按 AG-UI 协议生成 SSE 事件流，包含文本增量与工具调用过程，
 *    用于在没有任何 AgentScope 后端服务时联调前端。
 * 2. 远程转发：设置 AGUI_TARGET 后，把任意路径与方法的请求原样转发到已部署的
 *    AgentScope 服务（含预置的 REST 端点），前端依然只访问本机地址，从而绕过跨域限制。
 *
 * 用法：
 *   npm run mock:agui
 *   AGUI_TARGET=https://agentscope.example.com npm run mock:agui
 *   PORT=8099 AGUI_PATH=/ag-ui MOCK_DELAY=60 npm run mock:agui
 *
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 16:03:26
 */
import http from 'node:http'
import https from 'node:https'

// 监听端口
const PORT = Number(process.env.PORT || 8099)
// 远程 AgentScope 服务根地址；为空时走本地模拟模式
const TARGET = (process.env.AGUI_TARGET || '').replace(/\/+$/, '')
// AG-UI 端点路径，需与 public/config/index.js 的 aguiPath 保持一致
const AGUI_PATH = process.env.AGUI_PATH || '/ag-ui'
// 本地模拟模式下每个事件之间的间隔（毫秒）
const MOCK_DELAY = Number(process.env.MOCK_DELAY || 60)
// 请求体大小上限（字节）
const MAX_BODY = 1024 * 1024

// 允许前端任意来源访问，开发期避免 CORS 预检失败
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept, X-User-ID',
  'Access-Control-Max-Age': '86400'
}

// SSE 响应头
const SSE_HEADERS = {
  ...CORS_HEADERS,
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no'
}

const NORMALIZED_PATH = AGUI_PATH.startsWith('/') ? AGUI_PATH : `/${AGUI_PATH}`

// 若 AGUI_TARGET 已包含 AG-UI 端点路径，去掉该后缀，避免转发其它路径时重复拼接
const TARGET_BASE = TARGET.endsWith(NORMALIZED_PATH)
  ? TARGET.slice(0, -NORMALIZED_PATH.length)
  : TARGET

/**
 * 延时工具
 * @param {number} ms 毫秒数
 * @returns {Promise<void>} 延时完成
 */
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/**
 * 读取并解析 JSON 请求体
 * @param {object} req Node 请求对象
 * @returns {Promise<object>} 解析后的请求体
 */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', chunk => {
      raw += chunk
      if (raw.length > MAX_BODY) {
        reject(new Error('请求体过大'))
        req.destroy()
      }
    })
    req.on('end', () => {
      // 无请求体时返回 undefined，转发时不伪造空 JSON，避免 DELETE 等方法被上游拒绝
      if (!raw) {
        resolve(undefined)
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('请求体不是合法 JSON'))
      }
    })
    req.on('error', reject)
  })
}

/**
 * 输出一条 AG-UI SSE 事件
 * @param {object} res Node 响应对象
 * @param {object} event 事件对象
 * @returns {void}
 */
function sendEvent(res, event) {
  if (res.writableEnded || res.destroyed) return
  res.write(`data: ${JSON.stringify(event)}\n\n`)
}

/**
 * 输出 JSON 响应
 * @param {object} res Node 响应对象
 * @param {number} status HTTP 状态码
 * @param {object} data 响应数据
 * @returns {void}
 */
function sendJson(res, status, data) {
  res.writeHead(status, {
    ...CORS_HEADERS,
    'Content-Type': 'application/json; charset=utf-8'
  })
  res.end(JSON.stringify(data))
}

/**
 * 把长文本切成小块，模拟逐字流式输出
 * @param {string} text 原始文本
 * @param {number} size 每块字符数
 * @returns {Array<string>} 文本块列表
 */
function splitText(text, size = 8) {
  const chunks = []
  for (let index = 0; index < text.length; index += size) {
    chunks.push(text.slice(index, index + size))
  }
  return chunks
}

/**
 * 本地模拟模式：生成完整的 AG-UI 事件流
 * @param {object} res Node 响应对象
 * @param {object} payload RunAgentInput 请求体
 * @returns {Promise<void>} 流结束
 */
async function runMock(res, payload) {
  const threadId = payload.threadId || 'thread-local'
  const runId = payload.runId || 'run-local'
  const messages = Array.isArray(payload.messages) ? payload.messages : []
  const lastUser = [...messages].reverse().find(item => item && item.role === 'user')
  const question = String(lastUser?.content || '').trim() || '（空消息）'
  const messageId = `msg-${Date.now()}`
  const toolCallId = `call-${Date.now()}`

  // 客户端切换会话或点击停止时会断开连接，及时终止后续事件
  // 注意：请求体读完后 req.destroyed 会变为 true，不能用它判断连接是否存活
  let aborted = false
  res.on('close', () => {
    aborted = true
  })
  const alive = () => !aborted && !res.writableEnded && !res.destroyed

  res.writeHead(200, SSE_HEADERS)
  sendEvent(res, { type: 'RUN_STARTED', threadId, runId })
  await sleep(MOCK_DELAY)
  if (!alive()) return

  sendEvent(res, { type: 'TOOL_CALL_START', toolCallId, toolCallName: '知识检索', messageId })
  sendEvent(res, {
    type: 'TOOL_CALL_ARGS',
    toolCallId,
    delta: JSON.stringify({ query: question })
  })
  await sleep(MOCK_DELAY)
  if (!alive()) return

  sendEvent(res, { type: 'TOOL_CALL_END', toolCallId })
  sendEvent(res, {
    type: 'TOOL_CALL_RESULT',
    toolCallId,
    messageId: `${messageId}-tool`,
    role: 'tool',
    content: '本地桩服务已检索到 1 条模拟知识记录。'
  })
  await sleep(MOCK_DELAY)
  if (!alive()) return

  sendEvent(res, { type: 'TEXT_MESSAGE_START', messageId, role: 'assistant' })
  const answer = `已收到你的问题：「${question}」。这是本地 AG-UI 桩服务返回的模拟流式回复，用于验证前端的文本增量渲染与工具调用步骤。若启动本服务时设置 AGUI_TARGET，请求会被转发到真实的 AgentScope 服务。`
  for (const chunk of splitText(answer)) {
    if (!alive()) return
    sendEvent(res, { type: 'TEXT_MESSAGE_CONTENT', messageId, delta: chunk })
    await sleep(MOCK_DELAY)
  }

  if (!alive()) return
  sendEvent(res, { type: 'TEXT_MESSAGE_END', messageId })
  sendEvent(res, { type: 'RUN_FINISHED', threadId, runId })
  res.end()
}

/**
 * 远程转发模式：把任意路径与方法的请求原样透传到已部署的 AgentScope 服务
 * 除 AG-UI 对话外，预置的 REST 端点（/agent、/model、/workspace 等）也可经此代理访问
 * @param {object} req Node 请求对象
 * @param {object} res Node 响应对象
 * @param {string} pathname 请求路径
 * @param {string} search 查询字符串
 * @param {object|undefined} payload 已解析的请求体，GET 请求为 undefined
 * @returns {void}
 */
function runProxy(req, res, pathname, search, payload) {
  const targetUrl = `${TARGET_BASE}${pathname}${search}`

  let target
  try {
    target = new URL(targetUrl)
  } catch {
    sendJson(res, 500, { error: `无效的 AGUI_TARGET：${TARGET}` })
    return
  }

  const client = target.protocol === 'https:' ? https : http
  const bodyText = payload === undefined ? '' : JSON.stringify(payload)
  const headers = {
    'Content-Type': req.headers['content-type'] || 'application/json',
    Accept: req.headers.accept || 'application/json'
  }
  // 显式声明长度，避免无请求体时用 chunked 编码导致部分上游返回 400
  if (bodyText) headers['Content-Length'] = Buffer.byteLength(bodyText)
  // 透传前端配置的 Bearer Token 与 2.0 服务的多租户标识
  if (req.headers.authorization) headers.Authorization = req.headers.authorization
  if (req.headers['x-user-id']) headers['X-User-ID'] = req.headers['x-user-id']

  const upstream = client.request(target, { method: req.method, headers }, upstreamRes => {
    res.writeHead(upstreamRes.statusCode || 502, {
      ...CORS_HEADERS,
      'Content-Type': upstreamRes.headers['content-type'] || 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform'
    })
    upstreamRes.pipe(res)
  })

  upstream.on('error', error => {
    // 客户端已中止时不再尝试写响应，避免向已销毁的流写入
    if (res.destroyed) return
    if (res.headersSent) {
      if (!res.writableEnded) {
        sendEvent(res, { type: 'RUN_ERROR', message: `远程转发失败：${error.message}` })
        res.end()
      }
      return
    }
    sendJson(res, 502, { error: `无法连接远程 AgentScope 服务：${error.message}` })
  })

  // 前端中止请求时同步断开上游，避免远程 Agent 继续空跑
  res.on('close', () => {
    if (!res.writableEnded) upstream.destroy()
  })

  if (bodyText) upstream.end(bodyText)
  else upstream.end()
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const pathname = url.pathname

  // CORS 预检
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS)
    res.end()
    return
  }

  // 健康检查，便于确认当前工作模式
  if (req.method === 'GET' && (pathname === '/health' || pathname === '/')) {
    sendJson(res, 200, {
      ok: true,
      mode: TARGET ? 'proxy' : 'mock',
      target: TARGET || null,
      endpoint: `http://localhost:${PORT}${NORMALIZED_PATH}`,
      proxyAllPaths: Boolean(TARGET)
    })
    return
  }

  // 转发模式：任意路径与方法原样透传，供预置的 REST / SSE 端点使用
  if (TARGET) {
    let payload
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      try {
        payload = await readBody(req)
      } catch (error) {
        sendJson(res, 400, { error: error.message })
        return
      }
    }
    runProxy(req, res, pathname, url.search, payload)
    return
  }

  // 本地模拟模式：仅实现 AG-UI 对话端点
  if (req.method !== 'POST' || pathname !== NORMALIZED_PATH) {
    sendJson(res, 501, {
      error: `本地模拟模式仅实现 POST ${NORMALIZED_PATH}；访问其它端点请设置 AGUI_TARGET 转发远程服务`
    })
    return
  }

  let payload
  try {
    payload = await readBody(req)
  } catch (error) {
    sendJson(res, 400, { error: error.message })
    return
  }
  await runMock(res, payload || {})
})

server.listen(PORT, () => {
  const mode = TARGET ? `转发 → ${TARGET_BASE}（任意路径与方法）` : '本地模拟 AG-UI 事件'
  console.log(`[agui-mock] http://localhost:${PORT}${NORMALIZED_PATH}`)
  console.log(`[agui-mock] 工作模式：${mode}`)
  console.log(`[agui-mock] 健康检查：http://localhost:${PORT}/health`)
})
