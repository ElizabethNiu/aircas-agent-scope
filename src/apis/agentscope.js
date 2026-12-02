/**
 * AgentScope 平台接口预留客户端
 *
 * 按官方文档预置两套服务体系的调用入口：
 * 1. AgentScope Runtime v1.x（/process、/ag-ui、OpenAI 兼容端点、健康探针）
 * 2. AgentScope 2.0 智能体服务（/chat、/sessions、/agent、/model、/workspace 等 REST 资源）
 * 两套体系互不兼容，实际部署按所选形态使用对应分组即可。
 *
 * 所有端点路径统一在 public/config/index.js 的 endpoints 中维护，本文件不定义配置对象。
 * 仅返回 URL 的函数不发请求；发起请求的函数在 extendedApiEnabled 为 false 时返回 null，
 * 因此默认不会改变现有演示/桩服务链路。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 16:22:38
 */
import { getEndpointUrl, requestEndpoint } from '@/apis'

/* --------------------------------------------------------------------------
 * 一、服务探测与接口文档
 * ------------------------------------------------------------------------ */

/**
 * 健康检查地址
 * @returns {string} 完整 URL
 */
export function getHealthUrl() {
  return getEndpointUrl('health')
}

/**
 * 就绪探针地址
 * @returns {string} 完整 URL
 */
export function getReadinessUrl() {
  return getEndpointUrl('readiness')
}

/**
 * 存活探针地址
 * @returns {string} 完整 URL
 */
export function getLivenessUrl() {
  return getEndpointUrl('liveness')
}

/**
 * OpenAPI 规格地址
 * @returns {string} 完整 URL
 */
export function getOpenApiUrl() {
  return getEndpointUrl('openapi')
}

/**
 * FastAPI 文档页地址
 * @returns {string} 完整 URL
 */
export function getDocsUrl() {
  return getEndpointUrl('docs')
}

/**
 * 检查服务健康状态
 * @returns {Promise<object|null>} 健康信息，未启用时返回 null
 */
export function checkHealth() {
  return requestEndpoint('health')
}

/**
 * 拉取 OpenAPI 规格，可用于运行时发现实际可用端点
 * @returns {Promise<object|null>} OpenAPI 文档，未启用时返回 null
 */
export function fetchOpenApiSpec() {
  return requestEndpoint('openapi')
}

/* --------------------------------------------------------------------------
 * 二、AgentScope Runtime v1.x：原生流、后台任务与 OpenAI 兼容端点
 * ------------------------------------------------------------------------ */

/**
 * 原生 SSE 推理地址（POST /process，需服务端注册 @app.query）
 * @returns {string} 完整 URL
 */
export function getProcessUrl() {
  return getEndpointUrl('process')
}

/**
 * 后台任务提交地址
 * @returns {string} 完整 URL
 */
export function getProcessTaskUrl() {
  return getEndpointUrl('processTask')
}

/**
 * 后台任务状态查询地址
 * @param {string} taskId 任务 ID
 * @returns {string} 完整 URL
 */
export function getProcessTaskStatusUrl(taskId) {
  return getEndpointUrl('processTaskStatus', { taskId })
}

/**
 * OpenAI Responses API 兼容地址
 * @returns {string} 完整 URL
 */
export function getOpenAiResponsesUrl() {
  return getEndpointUrl('openaiResponses')
}

/**
 * OpenAI Chat Completions 兼容地址
 * @returns {string} 完整 URL
 */
export function getOpenAiChatUrl() {
  return getEndpointUrl('openaiChat')
}

/**
 * 中断运行地址（需服务端注册 /stop 路由）
 * @returns {string} 完整 URL
 */
export function getStopUrl() {
  return getEndpointUrl('stop')
}

/**
 * 提交后台流式任务
 * @param {object} payload AgentRequest 请求体
 * @returns {Promise<object|null>} 任务信息，未启用时返回 null
 */
export function submitProcessTask(payload) {
  return requestEndpoint('processTask', { method: 'POST', body: payload })
}

/**
 * 查询后台任务状态与结果
 * @param {string} taskId 任务 ID
 * @returns {Promise<object|null>} 任务状态，未启用时返回 null
 */
export function fetchProcessTask(taskId) {
  return requestEndpoint('processTaskStatus', { params: { taskId } })
}

/**
 * 中断当前会话运行
 * @param {object} payload 含 session_id / user_id 的请求体
 * @returns {Promise<object|null>} 中断结果，未启用时返回 null
 */
export function stopRun(payload) {
  return requestEndpoint('stop', { method: 'POST', body: payload })
}

/* --------------------------------------------------------------------------
 * 三、AgentScope 2.0 智能体服务：会话与聊天
 * ------------------------------------------------------------------------ */

/**
 * 按会话 SSE 事件流地址（支持缓冲回放与多订阅者）
 * @param {string} sessionId 会话 ID
 * @param {string} agentId 智能体 ID（可选）
 * @returns {string} 完整 URL
 */
export function getServiceStreamUrl(sessionId, agentId) {
  const url = getEndpointUrl('serviceStream', { sessionId })
  return agentId ? `${url}?agent_id=${encodeURIComponent(agentId)}` : url
}

/**
 * 触发一次 chat 运行，事件由会话 SSE 流异步投递
 * @param {object} payload 含 agent_id / session_id / input 的请求体
 * @returns {Promise<object|null>} 触发结果，未启用时返回 null
 */
export function triggerServiceChat(payload) {
  return requestEndpoint('serviceChat', { method: 'POST', body: payload })
}

/**
 * 获取会话列表
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} 会话列表，未启用时返回 null
 */
export function fetchServiceSessions(query) {
  return requestEndpoint('serviceSessions', { query })
}

/**
 * 获取会话消息记录
 * @param {string} sessionId 会话 ID
 * @param {object} query 分页等查询参数
 * @returns {Promise<Array|null>} 消息列表，未启用时返回 null
 */
export function fetchServiceMessages(sessionId, query) {
  return requestEndpoint('serviceMessages', { params: { sessionId }, query })
}

/* --------------------------------------------------------------------------
 * 四、AgentScope 2.0 智能体服务：资源 REST（对应平台各管理页面）
 * PATCH / DELETE 类接口的资源标识传递方式由后端 OpenAPI 规格决定，
 * 此处通过 query 或 body 由调用方传入，不臆造 URL 结构。
 * ------------------------------------------------------------------------ */

/**
 * 获取智能体列表（智能体管理页）
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} 智能体列表，未启用时返回 null
 */
export function fetchAgents(query) {
  return requestEndpoint('agents', { query })
}

/**
 * 创建智能体
 * @param {object} payload 智能体配置
 * @returns {Promise<object|null>} 新智能体，未启用时返回 null
 */
export function createAgent(payload) {
  return requestEndpoint('agents', { method: 'POST', body: payload })
}

/**
 * 更新智能体
 * @param {object} payload 更新内容
 * @param {object} query 资源标识等查询参数
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchAgent(payload, query) {
  return requestEndpoint('agents', { method: 'PATCH', body: payload, query })
}

/**
 * 删除智能体
 * @param {object} query 资源标识等查询参数
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteAgent(query) {
  return requestEndpoint('agents', { method: 'DELETE', query })
}

/**
 * 获取凭证列表
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} 凭证列表，未启用时返回 null
 */
export function fetchCredentials(query) {
  return requestEndpoint('credentials', { query })
}

/**
 * 获取凭证类型 JSON Schema，用于动态渲染表单
 * @returns {Promise<object|null>} Schema 集合，未启用时返回 null
 */
export function fetchCredentialSchemas() {
  return requestEndpoint('credentialSchemas')
}

/**
 * 创建凭证
 * @param {object} payload 凭证配置
 * @returns {Promise<object|null>} 新凭证，未启用时返回 null
 */
export function createCredential(payload) {
  return requestEndpoint('credentials', { method: 'POST', body: payload })
}

/**
 * 获取候选模型与 ModelCard 元数据（模型管理页）
 * @param {string} provider 模型供应商
 * @returns {Promise<Array|null>} 模型列表，未启用时返回 null
 */
export function fetchModels(provider) {
  return requestEndpoint('models', { query: provider ? { provider } : undefined })
}

/**
 * 获取计划任务列表（任务监控页）
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} 计划任务列表，未启用时返回 null
 */
export function fetchSchedules(query) {
  return requestEndpoint('schedules', { query })
}

/**
 * 获取某计划任务产生的会话
 * @param {string} scheduleId 计划任务 ID
 * @returns {Promise<Array|null>} 会话列表，未启用时返回 null
 */
export function fetchScheduleSessions(scheduleId) {
  return requestEndpoint('scheduleSessions', { params: { scheduleId } })
}

/**
 * 获取工作区 MCP client 列表（MCP 服务页）
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} MCP 列表，未启用时返回 null
 */
export function fetchWorkspaceMcps(query) {
  return requestEndpoint('workspaceMcp', { query })
}

/**
 * 向工作区挂载 MCP client
 * @param {object} payload MCP 配置
 * @returns {Promise<object|null>} 挂载结果，未启用时返回 null
 */
export function addWorkspaceMcp(payload) {
  return requestEndpoint('workspaceMcp', { method: 'POST', body: payload })
}

/**
 * 移除工作区 MCP client
 * @param {string} mcpName MCP 名称
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function removeWorkspaceMcp(mcpName) {
  return requestEndpoint('workspaceMcpItem', { params: { mcpName }, method: 'DELETE' })
}

/**
 * 获取工作区 Skill 列表（技能页）
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} Skill 列表，未启用时返回 null
 */
export function fetchWorkspaceSkills(query) {
  return requestEndpoint('workspaceSkill', { query })
}

/**
 * 向工作区添加 Skill
 * @param {object} payload Skill 配置
 * @returns {Promise<object|null>} 添加结果，未启用时返回 null
 */
export function addWorkspaceSkill(payload) {
  return requestEndpoint('workspaceSkill', { method: 'POST', body: payload })
}

/**
 * 移除工作区 Skill
 * @param {string} skillName Skill 名称
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function removeWorkspaceSkill(skillName) {
  return requestEndpoint('workspaceSkillItem', { params: { skillName }, method: 'DELETE' })
}
