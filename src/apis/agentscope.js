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
 *
 * 本文件是 AgentScope 接口的唯一定义处：普通 REST 请求统一走 requestEndpoint（基于 axios），
 * 会话 SSE 长连接因浏览器 axios（XHR）不支持流式响应体而保留 fetch；
 * 各业务页面只在自身 apis/index.js 中引用本文件，不再直接调用底层请求函数。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 16:22:38
 */
import { getEndpointUrl, getHeaders, requestEndpoint } from '@/apis'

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
 * 按会话中断地址
 * @param {string} sessionId 会话 ID
 * @returns {string} 完整 URL
 */
export function getServiceInterruptUrl(sessionId) {
  return getEndpointUrl('serviceInterrupt', { sessionId })
}

/**
 * 按会话状态查询地址
 * @param {string} sessionId 会话 ID
 * @returns {string} 完整 URL
 */
export function getServiceStatusUrl(sessionId) {
  return getEndpointUrl('serviceStatus', { sessionId })
}

/**
 * 中断指定会话的当前运行
 * @param {string} sessionId 会话 ID
 * @param {object} payload 可选中断参数
 * @returns {Promise<object|null>} 中断结果，未启用时返回 null
 */
export function interruptServiceSession(sessionId, payload) {
  return requestEndpoint('serviceInterrupt', {
    params: { sessionId },
    method: 'POST',
    body: payload
  })
}

/**
 * 查询会话运行状态
 * @param {string} sessionId 会话 ID
 * @returns {Promise<object|null>} 会话状态，未启用时返回 null
 */
export function fetchServiceStatus(sessionId) {
  return requestEndpoint('serviceStatus', { params: { sessionId } })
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
 * 创建会话，返回服务端分配的 session_id
 * @param {object} payload 含 agent_id、name 等字段
 * @returns {Promise<object|null>} 创建结果，未启用时返回 null
 */
export function createServiceSession(payload) {
  return requestEndpoint('serviceSessions', { method: 'POST', body: payload })
}

/**
 * 更新会话配置
 * @param {string} sessionId 会话 ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchServiceSession(sessionId, payload) {
  return requestEndpoint('serviceSessionItem', {
    params: { sessionId },
    method: 'PATCH',
    body: payload
  })
}

/**
 * 删除会话
 * @param {string} sessionId 会话 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteServiceSession(sessionId) {
  return requestEndpoint('serviceSessionItem', {
    params: { sessionId },
    method: 'DELETE'
  })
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
 * 获取智能体配置 Schema（AgentScope 2.0.9+ 的 /agent/schema/v2）
 * @returns {Promise<object|null>} Schema 集合，未启用时返回 null
 */
export function fetchAgentSchemaV2() {
  return requestEndpoint('agentSchemaV2')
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
 * 获取候选 TTS 模型（AgentScope 2.0.9+ 的 /tts-model）
 * @param {string} provider 模型供应商
 * @returns {Promise<Array|null>} TTS 模型列表，未启用时返回 null
 */
export function fetchTtsModels(provider) {
  return requestEndpoint('ttsModels', { query: provider ? { provider } : undefined })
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

/* --------------------------------------------------------------------------
 * 五、AgentScope 2.x 智能体服务：知识库
 * 文档导入通常为 multipart/form-data，通用 JSON 请求函数不覆盖上传场景，
 * 此处仅预置列表、状态、检索与元数据类接口，避免臆造请求体格式。
 * ------------------------------------------------------------------------ */

/**
 * 获取知识库列表
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} 知识库列表，未启用时返回 null
 */
export function fetchKnowledgeBases(query) {
  return requestEndpoint('knowledgeBases', { query })
}

/**
 * 创建知识库
 * @param {object} payload 知识库配置
 * @returns {Promise<object|null>} 新知识库，未启用时返回 null
 */
export function createKnowledgeBase(payload) {
  return requestEndpoint('knowledgeBases', { method: 'POST', body: payload })
}

/**
 * 更新知识库
 * @param {object} payload 更新内容
 * @param {object} query 资源标识等查询参数
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchKnowledgeBase(payload, query) {
  return requestEndpoint('knowledgeBases', { method: 'PATCH', body: payload, query })
}

/**
 * 删除知识库
 * @param {object} query 资源标识等查询参数
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteKnowledgeBase(query) {
  return requestEndpoint('knowledgeBases', { method: 'DELETE', query })
}

/**
 * 获取知识库文档列表
 * @param {string} knowledgeBaseId 知识库 ID
 * @param {object} query 查询参数
 * @returns {Promise<Array|null>} 文档列表，未启用时返回 null
 */
export function fetchKnowledgeBaseDocuments(knowledgeBaseId, query) {
  return requestEndpoint('knowledgeBaseDocuments', {
    params: { knowledgeBaseId },
    query
  })
}

/**
 * 获取知识库文档处理状态
 * @param {string} knowledgeBaseId 知识库 ID
 * @param {object} query 查询参数
 * @returns {Promise<object|null>} 处理状态，未启用时返回 null
 */
export function fetchKnowledgeBaseDocumentStatus(knowledgeBaseId, query) {
  return requestEndpoint('knowledgeBaseDocumentStatus', {
    params: { knowledgeBaseId },
    query
  })
}

/**
 * 删除知识库文档
 * @param {string} knowledgeBaseId 知识库 ID
 * @param {string} documentId 文档 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function removeKnowledgeBaseDocument(knowledgeBaseId, documentId) {
  return requestEndpoint('knowledgeBaseDocumentItem', {
    params: { knowledgeBaseId, documentId },
    method: 'DELETE'
  })
}

/**
 * 知识库检索
 * @param {string} knowledgeBaseId 知识库 ID
 * @param {object} payload 检索参数
 * @returns {Promise<object|null>} 检索结果，未启用时返回 null
 */
export function searchKnowledgeBase(knowledgeBaseId, payload) {
  return requestEndpoint('knowledgeBaseSearch', {
    params: { knowledgeBaseId },
    method: 'POST',
    body: payload
  })
}

/**
 * 获取可用 Embedding 模型
 * @returns {Promise<Array|null>} 模型列表，未启用时返回 null
 */
export function fetchKnowledgeBaseEmbeddingModels() {
  return requestEndpoint('knowledgeBaseEmbeddingModels')
}

/**
 * 获取知识库支持的内容类型
 * @returns {Promise<Array|null>} 内容类型列表，未启用时返回 null
 */
export function fetchKnowledgeBaseContentTypes() {
  return requestEndpoint('knowledgeBaseContentTypes')
}

/**
 * 获取知识库中间件参数 Schema
 * @returns {Promise<object|null>} Schema 集合，未启用时返回 null
 */
export function fetchKnowledgeBaseMiddlewareSchema() {
  return requestEndpoint('knowledgeBaseMiddlewareSchema')
}

/* --------------------------------------------------------------------------
 * 六、AgentScope 2.0.11 新增端点：资源 ID 直连、实时语音、工作区、通道、Hub、SOP
 * 统一通过 requestEndpoint 调用，扩展接口未启用时返回 null，不发起请求。
 * ------------------------------------------------------------------------ */

/**
 * 按 ID 更新智能体
 * @param {string} agentId 智能体 ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchAgentById(agentId, payload) {
  return requestEndpoint('agentItem', { params: { agentId }, method: 'PATCH', body: payload })
}

/**
 * 按 ID 删除智能体
 * @param {string} agentId 智能体 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteAgentById(agentId) {
  return requestEndpoint('agentItem', { params: { agentId }, method: 'DELETE' })
}

/**
 * 按 ID 更新凭证
 * @param {string} credentialId 凭证 ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchCredentialById(credentialId, payload) {
  return requestEndpoint('credentialItem', { params: { credentialId }, method: 'PATCH', body: payload })
}

/**
 * 按 ID 删除凭证
 * @param {string} credentialId 凭证 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteCredentialById(credentialId) {
  return requestEndpoint('credentialItem', { params: { credentialId }, method: 'DELETE' })
}

/**
 * 按 ID 更新计划任务
 * @param {string} scheduleId 计划任务 ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchScheduleById(scheduleId, payload) {
  return requestEndpoint('scheduleItem', { params: { scheduleId }, method: 'PATCH', body: payload })
}

/**
 * 按 ID 删除计划任务
 * @param {string} scheduleId 计划任务 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteScheduleById(scheduleId) {
  return requestEndpoint('scheduleItem', { params: { scheduleId }, method: 'DELETE' })
}

/**
 * 获取实时语音模型
 * @param {string} provider 凭证类型
 * @returns {Promise<Array|null>} 模型列表，未启用时返回 null
 */
export function fetchRealtimeModels(provider) {
  return requestEndpoint('realtimeModels', { query: provider ? { provider } : undefined })
}

/**
 * 获取浏览器可用的 STUN/TURN 配置
 * @returns {Promise<object|null>} 实时配置，未启用时返回 null
 */
export function fetchRealtimeConfig() {
  return requestEndpoint('realtimeConfig')
}

/**
 * 提交浏览器 SDP Offer
 * @param {string} sessionId 会话 ID
 * @param {object} payload 含 agent_id、sdp、type 的请求体
 * @returns {Promise<object|null>} SDP Answer，未启用时返回 null
 */
export function submitRealtimeOffer(sessionId, payload) {
  return requestEndpoint('realtimeOffer', {
    params: { sessionId },
    method: 'POST',
    body: payload
  })
}

/**
 * 从资源市场挂载 MCP client
 * @param {object} payload MCP 配置
 * @returns {Promise<object|null>} 挂载结果，未启用时返回 null
 */
export function addWorkspaceMcpFromLibrary(payload) {
  return requestEndpoint('workspaceMcpFromLibrary', { method: 'POST', body: payload })
}

/**
 * 上传工作区 Skill
 * @param {object} payload Skill 内容（multipart 场景需扩展专用请求函数）
 * @returns {Promise<object|null>} 上传结果，未启用时返回 null
 */
export function uploadWorkspaceSkill(payload) {
  return requestEndpoint('workspaceSkillUpload', { method: 'POST', body: payload })
}

/**
 * 从资源市场添加 Skill
 * @param {object} payload Skill 配置
 * @returns {Promise<object|null>} 添加结果，未启用时返回 null
 */
export function addWorkspaceSkillFromLibrary(payload) {
  return requestEndpoint('workspaceSkillFromLibrary', { method: 'POST', body: payload })
}

/**
 * 获取工作区目录
 * @returns {Promise<Array|null>} 目录列表，未启用时返回 null
 */
export function fetchWorkspaceDirectories() {
  return requestEndpoint('workspaceDirectories')
}

/**
 * 获取工作区状态
 * @returns {Promise<object|null>} 工作区状态，未启用时返回 null
 */
export function fetchWorkspaceStatus() {
  return requestEndpoint('workspaceStatus')
}

/**
 * 获取工作区文件列表
 * @returns {Promise<Array|null>} 文件列表，未启用时返回 null
 */
export function fetchWorkspaceFiles() {
  return requestEndpoint('workspaceFiles')
}

/**
 * 获取工作区文件下载令牌
 * @param {object} payload 文件路径等参数
 * @returns {Promise<object|null>} 下载令牌，未启用时返回 null
 */
export function createWorkspaceDownloadToken(payload) {
  return requestEndpoint('workspaceDownloadToken', { method: 'POST', body: payload })
}

/**
 * 获取知识库切块器
 * @returns {Promise<Array|null>} 切块器列表，未启用时返回 null
 */
export function fetchKnowledgeBaseChunkers() {
  return requestEndpoint('knowledgeBaseChunkers')
}

/**
 * 获取知识库文档切块
 * @param {string} knowledgeBaseId 知识库 ID
 * @param {string} documentId 文档 ID
 * @returns {Promise<Array|null>} 切块列表，未启用时返回 null
 */
export function fetchKnowledgeBaseDocumentChunks(knowledgeBaseId, documentId) {
  return requestEndpoint('knowledgeBaseDocumentChunks', {
    params: { knowledgeBaseId, documentId }
  })
}

/**
 * 获取知识库文档下载令牌
 * @param {string} knowledgeBaseId 知识库 ID
 * @param {string} documentId 文档 ID
 * @param {object} payload 下载参数
 * @returns {Promise<object|null>} 下载令牌，未启用时返回 null
 */
export function createKnowledgeBaseDocumentDownloadToken(knowledgeBaseId, documentId, payload) {
  return requestEndpoint('knowledgeBaseDocumentDownloadToken', {
    params: { knowledgeBaseId, documentId },
    method: 'POST',
    body: payload
  })
}

/**
 * 获取通道列表
 * @returns {Promise<Array|null>} 通道列表，未启用时返回 null
 */
export function fetchChannels() {
  return requestEndpoint('channels')
}

/**
 * 获取通道类型
 * @returns {Promise<Array|null>} 类型列表，未启用时返回 null
 */
export function fetchChannelTypes() {
  return requestEndpoint('channelTypes')
}

/**
 * 创建通道
 * @param {object} payload 通道配置
 * @returns {Promise<object|null>} 新通道，未启用时返回 null
 */
export function createChannel(payload) {
  return requestEndpoint('channels', { method: 'POST', body: payload })
}

/**
 * 获取通道详情
 * @param {string} channelId 通道 ID
 * @returns {Promise<object|null>} 通道详情，未启用时返回 null
 */
export function fetchChannel(channelId) {
  return requestEndpoint('channelItem', { params: { channelId } })
}

/**
 * 更新通道
 * @param {string} channelId 通道 ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchChannel(channelId, payload) {
  return requestEndpoint('channelItem', { params: { channelId }, method: 'PATCH', body: payload })
}

/**
 * 删除通道
 * @param {string} channelId 通道 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteChannel(channelId) {
  return requestEndpoint('channelItem', { params: { channelId }, method: 'DELETE' })
}

/**
 * 获取通道状态
 * @param {string} channelId 通道 ID
 * @returns {Promise<object|null>} 通道状态，未启用时返回 null
 */
export function fetchChannelStatus(channelId) {
  return requestEndpoint('channelStatus', { params: { channelId } })
}

/**
 * 获取通道关联会话
 * @param {string} channelId 通道 ID
 * @returns {Promise<Array|null>} 会话列表，未启用时返回 null
 */
export function fetchChannelSessions(channelId) {
  return requestEndpoint('channelSessions', { params: { channelId } })
}

/**
 * 获取通道关联 Chat ID
 * @param {string} channelId 通道 ID
 * @returns {Promise<Array|null>} Chat ID 列表，未启用时返回 null
 */
export function fetchChannelChatIds(channelId) {
  return requestEndpoint('channelChatIds', { params: { channelId } })
}

/**
 * 启用通道
 * @param {string} channelId 通道 ID
 * @returns {Promise<object|null>} 启用结果，未启用时返回 null
 */
export function enableChannel(channelId) {
  return requestEndpoint('channelEnable', { params: { channelId }, method: 'POST' })
}

/**
 * 停用通道
 * @param {string} channelId 通道 ID
 * @returns {Promise<object|null>} 停用结果，未启用时返回 null
 */
export function disableChannel(channelId) {
  return requestEndpoint('channelDisable', { params: { channelId }, method: 'POST' })
}

/**
 * 获取通道绑定列表
 * @returns {Promise<Array|null>} 绑定列表，未启用时返回 null
 */
export function fetchChannelBindings() {
  return requestEndpoint('channelBindings')
}

/**
 * 创建通道绑定
 * @param {object} payload 绑定配置
 * @returns {Promise<object|null>} 新绑定，未启用时返回 null
 */
export function createChannelBinding(payload) {
  return requestEndpoint('channelBindings', { method: 'POST', body: payload })
}

/**
 * 取消通道绑定
 * @param {string} bindingId 绑定 ID
 * @returns {Promise<object|null>} 取消结果，未启用时返回 null
 */
export function cancelChannelBinding(bindingId) {
  return requestEndpoint('channelBindingCancel', { params: { bindingId }, method: 'POST' })
}

/**
 * 获取 Hub MCP 列表
 * @returns {Promise<Array|null>} MCP 列表，未启用时返回 null
 */
export function fetchHubMcp() {
  return requestEndpoint('hubMcp')
}

/**
 * 获取 Hub MCP 卡片
 * @param {string} hubId Hub ID
 * @returns {Promise<Array|null>} 卡片列表，未启用时返回 null
 */
export function fetchHubMcpCards(hubId) {
  return requestEndpoint('hubMcpCards', { params: { hubId } })
}

/**
 * 安装 Hub MCP 卡片
 * @param {string} hubId Hub ID
 * @param {string} cardId 卡片 ID
 * @returns {Promise<object|null>} 安装结果，未启用时返回 null
 */
export function installHubMcpCard(hubId, cardId) {
  return requestEndpoint('hubMcpInstall', { params: { hubId, cardId }, method: 'POST' })
}

/**
 * 获取 Hub Skill 列表
 * @returns {Promise<Array|null>} Skill 列表，未启用时返回 null
 */
export function fetchHubSkill() {
  return requestEndpoint('hubSkill')
}

/**
 * 获取 Hub Skill 卡片
 * @param {string} hubId Hub ID
 * @returns {Promise<Array|null>} 卡片列表，未启用时返回 null
 */
export function fetchHubSkillCards(hubId) {
  return requestEndpoint('hubSkillCards', { params: { hubId } })
}

/**
 * 安装 Hub Skill 卡片
 * @param {string} hubId Hub ID
 * @param {string} cardId 卡片 ID
 * @returns {Promise<object|null>} 安装结果，未启用时返回 null
 */
export function installHubSkillCard(hubId, cardId) {
  return requestEndpoint('hubSkillInstall', { params: { hubId, cardId }, method: 'POST' })
}

/**
 * 获取 SOP 列表
 * @returns {Promise<Array|null>} SOP 列表，未启用时返回 null
 */
export function fetchSops() {
  return requestEndpoint('sops')
}

/**
 * 获取 SOP Schema
 * @returns {Promise<object|null>} Schema，未启用时返回 null
 */
export function fetchSopSchema() {
  return requestEndpoint('sopSchema')
}

/**
 * 获取 SOP 详情
 * @param {string} sopId SOP ID
 * @returns {Promise<object|null>} SOP 详情，未启用时返回 null
 */
export function fetchSop(sopId) {
  return requestEndpoint('sopItem', { params: { sopId } })
}

/**
 * 创建 SOP
 * @param {object} payload SOP 配置
 * @returns {Promise<object|null>} 新 SOP，未启用时返回 null
 */
export function createSop(payload) {
  return requestEndpoint('sops', { method: 'POST', body: payload })
}

/**
 * 更新 SOP
 * @param {string} sopId SOP ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchSop(sopId, payload) {
  return requestEndpoint('sopItem', { params: { sopId }, method: 'PATCH', body: payload })
}

/**
 * 删除 SOP
 * @param {string} sopId SOP ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteSop(sopId) {
  return requestEndpoint('sopItem', { params: { sopId }, method: 'DELETE' })
}

/**
 * 获取 SOP 运行记录
 * @returns {Promise<Array|null>} 运行列表，未启用时返回 null
 */
export function fetchSopRuns() {
  return requestEndpoint('sopRuns')
}

/**
 * 获取 SOP 运行详情
 * @param {string} sopRunId 运行 ID
 * @returns {Promise<object|null>} 运行详情，未启用时返回 null
 */
export function fetchSopRun(sopRunId) {
  return requestEndpoint('sopRunItem', { params: { sopRunId } })
}

/**
 * 删除 SOP 运行记录
 * @param {string} sopRunId 运行 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteSopRun(sopRunId) {
  return requestEndpoint('sopRunItem', { params: { sopRunId }, method: 'DELETE' })
}

/**
 * 提交 SOP 运行裁决
 * @param {string} sopRunId 运行 ID
 * @param {object} payload 裁决内容
 * @returns {Promise<object|null>} 裁决结果，未启用时返回 null
 */
export function decideSopRun(sopRunId, payload) {
  return requestEndpoint('sopRunVerdict', { params: { sopRunId }, method: 'POST', body: payload })
}

/**
 * 启动一次 SOP 运行
 * @param {string} sopId SOP ID
 * @param {object} payload 运行参数
 * @returns {Promise<object|null>} 运行结果，未启用时返回 null
 */
export function startSopRun(sopId, payload) {
  return requestEndpoint('sopStartRun', { params: { sopId }, method: 'POST', body: payload })
}

/**
 * 按 ID 更新 MCP 资源
 * @param {string} mcpId MCP ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 更新结果，未启用时返回 null
 */
export function patchMcp(mcpId, payload) {
  return requestEndpoint('mcpItem', { params: { mcpId }, method: 'PATCH', body: payload })
}

/**
 * 按 ID 删除 MCP 资源
 * @param {string} mcpId MCP ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteMcp(mcpId) {
  return requestEndpoint('mcpItem', { params: { mcpId }, method: 'DELETE' })
}

/**
 * 获取 Skill 详情
 * @param {string} skillId Skill ID
 * @returns {Promise<object|null>} Skill 详情，未启用时返回 null
 */
export function fetchSkill(skillId) {
  return requestEndpoint('skillItem', { params: { skillId } })
}

/**
 * 按 ID 删除 Skill
 * @param {string} skillId Skill ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteSkill(skillId) {
  return requestEndpoint('skillItem', { params: { skillId }, method: 'DELETE' })
}

/* --------------------------------------------------------------------------
 * 七、AgentScope 2.x 原生协议：请求构造、事件标准化与 SSE 订阅
 * 原对话模块 native.js 的能力统一收敛至此，页面只在自身 apis/index.js 引用。
 * 说明：SSE 长连接需逐帧读取响应体，浏览器 axios（XHR）不支持流式读取，
 * 因此仅此一处保留 fetch；其余 REST 请求全部经 requestEndpoint（axios）发出。
 * ------------------------------------------------------------------------ */

/**
 * 生成带前缀的唯一 ID
 * @param {string} prefix ID 前缀
 * @returns {string} 唯一 ID
 */
export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * 构造 POST /chat/ 的 input 消息体
 * @param {string} text 用户输入文本
 * @param {string} userId 用户标识，未配置时使用 user
 * @returns {object} AgentScope Msg 结构
 */
export function buildChatInput(text, userId) {
  return {
    name: userId || 'user',
    role: 'user',
    content: [{ type: 'text', text }]
  }
}

/**
 * 把任意值转为可展示文本（原生事件标准化专用）
 * @param {*} value 原值
 * @returns {string} 文本
 */
function toEventText(value) {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    return value.map(item => toEventText(item?.text ?? item?.content ?? item)).filter(Boolean).join(' ')
  }
  if (typeof value === 'object') {
    return toEventText(value.text ?? value.content ?? value.value ?? '')
  }
  return String(value)
}

/**
 * 标准化单个 AgentScope 原生事件
 * 未知事件保留 RAW，便于后续扩展渲染而不丢失信息。
 * @param {object} raw 原始事件对象
 * @returns {object|null} 标准化事件，无效事件返回 null
 */
export function normalizeNativeEvent(raw) {
  if (!raw || typeof raw !== 'object') return null

  const type = String(raw.type || '').toUpperCase()
  const replyId = raw.reply_id || raw.replyId || ''
  const blockId = raw.block_id || raw.blockId || replyId
  const toolCallId = raw.tool_call_id || raw.toolCallId || ''

  switch (type) {
    case 'REPLY_START':
      return { type: 'RUN_STARTED', threadId: raw.session_id || raw.sessionId || '', runId: replyId }
    case 'REPLY_END': {
      const error = raw.error || (raw.finished_reason === 'error' ? '运行失败' : '')
      return error
        ? { type: 'RUN_ERROR', runId: replyId, message: toEventText(error) }
        : { type: 'RUN_FINISHED', threadId: raw.session_id || '', runId: replyId }
    }
    case 'TEXT_BLOCK_START':
      return { type: 'TEXT_MESSAGE_START', messageId: blockId, role: 'assistant' }
    case 'TEXT_BLOCK_DELTA':
      return { type: 'TEXT_MESSAGE_CONTENT', messageId: blockId, delta: raw.delta || '' }
    case 'TEXT_BLOCK_END':
      return { type: 'TEXT_MESSAGE_END', messageId: blockId, text: raw.text || '' }
    case 'TOOL_CALL_START':
      return {
        type: 'TOOL_CALL_START',
        toolCallId,
        toolCallName: raw.tool_call_name || raw.toolCallName || '工具调用',
        messageId: replyId
      }
    case 'TOOL_CALL_DELTA':
      return { type: 'TOOL_CALL_ARGS', toolCallId, delta: toEventText(raw.delta) }
    case 'TOOL_CALL_END':
      return { type: 'TOOL_CALL_END', toolCallId }
    case 'TOOL_RESULT_TEXT_DELTA':
      return { type: 'TOOL_CALL_RESULT', toolCallId, messageId: replyId, content: toEventText(raw.delta) }
    case 'TOOL_RESULT_END':
      return { type: 'TOOL_CALL_RESULT', toolCallId, messageId: replyId, content: toEventText(raw.result ?? raw.content) }
    case 'THINKING_BLOCK_DELTA':
      return { type: 'THINKING', messageId: blockId, delta: toEventText(raw.delta) }
    case 'HINT_BLOCK':
      return { type: 'STEP', name: '提示', detail: toEventText(raw.hint) }
    case 'MODEL_CALL_END':
      return {
        type: 'STEP',
        name: '模型调用完成',
        detail: `输入 ${raw.input_tokens || 0} / 输出 ${raw.output_tokens || 0} tokens`
      }
    case 'REQUIRE_USER_CONFIRM':
      return { type: 'STEP', name: '等待用户确认', detail: toEventText(raw.tool_calls || raw.toolCalls) }
    case 'REQUIRE_EXTERNAL_EXECUTION':
      return { type: 'STEP', name: '等待外部执行', detail: toEventText(raw.tool_calls || raw.toolCalls) }
    case 'EXCEED_MAX_ITERS':
      return { type: 'STEP', name: '达到最大迭代次数', detail: toEventText(raw.name) }
    default:
      return { type: 'RAW', raw }
  }
}

/**
 * 订阅会话 SSE 事件流
 * 原生流为长连接，服务端每 30 秒发送心跳注释帧，本函数不做硬超时，
 * 仅通过外部 signal 中止；断线重连可传入 after 游标继续回放。
 * @param {string} sessionId 会话 ID
 * @param {string} agentId 智能体 ID
 * @param {object} options 调用选项
 * @param {Function} options.onEvent 事件回调
 * @param {AbortSignal} options.signal 外部中止信号
 * @param {string} options.after 回放游标
 * @param {boolean} options.stopOnEnd 收到运行结束事件后是否停止订阅，默认 true
 * @returns {Promise<void>} 流结束
 */
export function streamSessionEvents(sessionId, agentId, options = {}) {
  const { onEvent, signal, after, stopOnEnd = true } = options
  const controller = new AbortController()
  let finished = false

  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  const search = new URLSearchParams({ agent_id: agentId })
  if (after) search.set('after', after)
  const url = `${getEndpointUrl('serviceStream', { sessionId })}?${search.toString()}`

  return fetch(url, {
    method: 'GET',
    headers: getHeaders('text/event-stream'),
    signal: controller.signal
  }).then(async response => {
    if (!response.ok) {
      let detail = ''
      try {
        detail = await response.text()
      } catch (error) {
        detail = ''
      }
      throw new Error(`AgentScope 事件流返回 ${response.status}${detail ? `：${detail.slice(0, 200)}` : ''}`)
    }
    if (!response.body) throw new Error('AgentScope 事件流未返回可读取的响应体')

    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''

    const handleLine = line => {
      const text = line.trim()
      // 心跳注释帧与空行直接忽略
      if (!text || text.startsWith(':') || !text.startsWith('data:')) return
      const data = text.slice(5).trim()
      if (!data) return
      let raw
      try {
        raw = JSON.parse(data)
      } catch (error) {
        return
      }
      const event = normalizeNativeEvent(raw)
      if (event && typeof onEvent === 'function') onEvent(event)
      // 原生会话流跨多次运行保持打开，收到本次运行终态后主动停止订阅
      if (stopOnEnd && (event?.type === 'RUN_FINISHED' || event?.type === 'RUN_ERROR')) {
        finished = true
        controller.abort()
      }
    }

    try {
      while (!finished) {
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
    } catch (error) {
      if (!finished || error?.name !== 'AbortError') throw error
    }
    if (!finished && buffer.trim()) handleLine(buffer)
  })
}

/* --------------------------------------------------------------------------
 * 八、会话 REST 页面适配层
 * 原对话模块 session.js 的能力统一收敛至此：基于本文件已有的会话接口，
 * 把官方响应规范化为页面结构；扩展接口未启用时返回 null。
 * ------------------------------------------------------------------------ */

/**
 * 从各种包装响应中提取数组
 * @param {*} value 接口响应
 * @param {string} key 目标数组键
 * @returns {Array} 数据数组
 */
function asSessionArray(value, key) {
  if (Array.isArray(value)) return value
  if (!value || typeof value !== 'object') return []
  if (Array.isArray(value[key])) return value[key]
  if (value.data && Array.isArray(value.data[key])) return value.data[key]
  if (Array.isArray(value.data)) return value.data
  return []
}

/**
 * 规范化单个会话视图为页面结构
 * @param {object} view 官方 SessionView
 * @param {number} index 序号
 * @returns {object} 页面会话对象
 */
function normalizeSessionView(view, index) {
  const record = view?.session && typeof view.session === 'object' ? view.session : view || {}
  const config = record.config && typeof record.config === 'object' ? record.config : {}
  const id = String(record.id || record.session_id || `session-${index + 1}`)
  return {
    id,
    remoteSessionId: id,
    agentId: String(record.agent_id || ''),
    title: String(config.name || record.name || `会话 ${index + 1}`),
    time: String(record.updated_at || record.created_at || ''),
    projectId: null,
    archived: false,
    mode: record.team_id ? 'multi' : 'single',
    status: String(view?.status || 'idle'),
    messages: []
  }
}

/**
 * 获取项目列表
 * AgentScope 官方暂无项目端点，返回 null 让页面保留默认项目数据。
 * @returns {Promise<null>} 固定返回 null
 */
export function fetchProjects() {
  return Promise.resolve(null)
}

/**
 * 获取会话列表（页面结构）
 * @returns {Promise<Array|null>} 会话列表，未启用时返回 null
 */
export async function fetchSessions() {
  const response = await fetchServiceSessions()
  if (response === null || response === undefined) return null
  return asSessionArray(response, 'sessions').map(normalizeSessionView)
}

/**
 * 获取会话消息历史（原始消息，未启用时返回 null）
 * @param {string} sessionId 会话 ID
 * @returns {Promise<Array|null>} 消息数组，未启用时返回 null
 */
export async function fetchMessages(sessionId) {
  const response = await fetchServiceMessages(sessionId)
  if (response === null || response === undefined) return null
  return asSessionArray(response, 'messages')
}

/**
 * 创建会话
 * @param {object} payload 含 agent_id、name 的请求体
 * @returns {Promise<object|null>} 官方响应，未启用时返回 null
 */
export function createSession(payload) {
  return createServiceSession(payload)
}

/**
 * 更新会话
 * @param {string} sessionId 会话 ID
 * @param {object} payload 更新内容
 * @returns {Promise<object|null>} 官方响应，未启用时返回 null
 */
export function updateSession(sessionId, payload) {
  return patchServiceSession(sessionId, payload)
}

/**
 * 删除会话
 * @param {string} sessionId 会话 ID
 * @returns {Promise<boolean|null>} 删除结果，未启用时返回 null
 */
export function deleteSession(sessionId) {
  return deleteServiceSession(sessionId)
}
