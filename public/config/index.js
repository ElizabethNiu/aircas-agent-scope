/**
 * 应用运行时配置
 * 本文件由 public 原样输出到 dist/config/index.js，部署后可直接修改，无需重新打包。
 * 在 index.html 中通过普通 script 于入口脚本之前加载，供 src/apis 读取。
 * 注意：public 中的内容可被浏览器访问，禁止存放真实密码、私钥等敏感信息。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 15:00:37
 */
window.__AGENTSCOPE_CONFIG__ = {
  // 运行模式：mock（对话回复走前端模拟） | agui（对接 AgentScope AG-UI 接口）
  // 页面列表数据由下方 extendedApiEnabled 单独控制，与 mode 无关
  // 切回纯前端模拟回复：把 mode 改回 'mock' 即可，baseUrl 可留空
  mode: 'agui',
  // 服务根地址：当前指向内网已部署的 AgentScope 2.0.11 Agent Service
  // 若浏览器跨域受限，可保持本地址为 http://localhost:8099 并启动代理：
  //   AGUI_TARGET=http://192.168.54.52:8000 npm run mock:agui
  // 部署到其它环境时直接修改本文件即可，无需重新打包。
  baseUrl: 'http://192.168.54.52:8000',
  // AG-UI 对话端点，默认 /ag-ui；需与桩服务的 AGUI_PATH 一致
  // AgentScope 2.x Agent Service 原生对话走 POST /chat + GET /sessions/{sessionId}/stream；
  // 仅当服务端安装 AG-UI 协议中间件时才使用 /ag-ui 类端点，Java 版通常为 /agui/run。
  aguiPath: '/ag-ui',
  // 会话管理 REST 接口前缀，后端提供后填写，如 /api
  sessionBaseUrl: '',
  // 请求超时时间（毫秒）
  timeout: 60000,
  // 可选鉴权 Token；生产环境建议由后端代理处理鉴权，避免在浏览器暴露
  token: '',

  // 扩展 API 总开关：true 时页面拉取真实平台数据，并以原生 2.x 协议进行对话
  // 关闭后页面展示内置默认数据，对话走演示回复，不发起任何扩展接口请求
  extendedApiEnabled: true,
  // AgentScope 2.x 默认鉴权依赖 X-User-ID 请求头，值为空时服务端返回 401
  // 这里使用演示账号标识；生产环境应替换为真实鉴权方案，不要写死真实凭据
  userId: 'admin',

  // 已知 AgentScope API 端点路径（唯一配置源，src/apis 只负责读取与拼接）
  // 路径中的 {xxx} 为占位符，调用时由 src/apis 替换为实际值
  // 说明：AgentScope Runtime v1.x 与 2.0 智能体服务是两套互不兼容的服务体系，
  //       实际部署只需按所选形态使用对应分组，未使用的分组保持默认即可。
  // 2.x 分组按 AgentScope 2.0.11 官方包路由（FastAPI /openapi.json）整理：
  // https://docs.agentscope.io/zh/versions/2.0.11/deploy/agent-service
  endpoints: {
    // —— AgentScope Runtime v1.x（agentscope-runtime，示例端口 8090）——
    // POST /process：原生 SSE 流式推理，需服务端用 @app.query 注册后才存在
    process: '/process',
    // POST /process/task：提交后台流式任务（需 enable_stream_task=True）
    processTask: '/process/task',
    // GET /process/task/{taskId}：查询后台任务状态与最终结果
    processTaskStatus: '/process/task/{taskId}',
    // POST /compatible-mode/v1/responses：OpenAI Responses API 兼容端点
    openaiResponses: '/compatible-mode/v1/responses',
    // POST /compatible-mode/v1/chat/completions：OpenAI Chat Completions 兼容端点
    openaiChat: '/compatible-mode/v1/chat/completions',
    // POST /stop：中断当前会话运行（需服务端自行注册该路由）
    stop: '/stop',
    // GET 内置健康探针与 FastAPI 文档
    health: '/health',
    readiness: '/readiness',
    liveness: '/liveness',
    openapi: '/openapi.json',
    docs: '/docs',

    // —— AgentScope 2.x 智能体服务（Agent Service，示例端口 8000）——
    // 对话：POST /chat/ 触发运行，GET /sessions/{id}/stream 订阅 AgentEvent SSE
    serviceChat: '/chat/',
    serviceStream: '/sessions/{sessionId}/stream',
    // 会话控制：中断运行与查询统一状态（running/idle/awaiting_permission/awaiting_external_result）
    serviceInterrupt: '/sessions/{sessionId}/interrupt',
    serviceStatus: '/sessions/{sessionId}/status',
    // 会话 CRUD 与消息历史
    serviceSessions: '/sessions/',
    serviceSessionItem: '/sessions/{sessionId}',
    serviceMessages: '/sessions/{sessionId}/messages',
    // 智能体与 Schema
    agents: '/agent/',
    agentItem: '/agent/{agentId}',
    agentSchemaV2: '/agent/schema/v2',
    agentSchemaLegacy: '/agent/schema',
    // 凭证与模型
    credentials: '/credential/',
    credentialItem: '/credential/{credentialId}',
    credentialSchemas: '/credential/schemas',
    models: '/model/',
    ttsModels: '/tts-model/',
    embeddingModels: '/embedding-model/',
    realtimeModels: '/realtime/models',
    realtimeConfig: '/realtime/config',
    realtimeOffer: '/realtime/sessions/{sessionId}/offer',
    // 计划任务
    schedules: '/schedule/',
    scheduleItem: '/schedule/{scheduleId}',
    scheduleSessions: '/schedule/{scheduleId}/sessions',
    // 工作区：MCP、Skill、目录、状态与文件
    workspaceMcp: '/workspace/mcp',
    workspaceMcpFromLibrary: '/workspace/mcp/from-library',
    workspaceMcpItem: '/workspace/mcp/{mcpName}',
    workspaceSkill: '/workspace/skill',
    workspaceSkillUpload: '/workspace/skill/upload',
    workspaceSkillFromLibrary: '/workspace/skill/from-library',
    workspaceSkillItem: '/workspace/skill/{skillName}',
    workspaceDirectories: '/workspace/directories',
    workspaceStatus: '/workspace/status',
    workspaceFiles: '/workspace/files',
    workspaceDownloadToken: '/workspace/files/download-token',
    // 知识库
    knowledgeBases: '/knowledge_bases/',
    knowledgeBaseItem: '/knowledge_bases/{knowledgeBaseId}',
    knowledgeBaseDocuments: '/knowledge_bases/{knowledgeBaseId}/documents',
    knowledgeBaseDocumentItem: '/knowledge_bases/{knowledgeBaseId}/documents/{documentId}',
    knowledgeBaseDocumentStatus: '/knowledge_bases/{knowledgeBaseId}/documents/status',
    knowledgeBaseDocumentChunks: '/knowledge_bases/{knowledgeBaseId}/documents/{documentId}/chunks',
    knowledgeBaseDocumentDownloadToken: '/knowledge_bases/{knowledgeBaseId}/documents/{documentId}/download_token',
    knowledgeBaseSearch: '/knowledge_bases/{knowledgeBaseId}/search',
    knowledgeBaseEmbeddingModels: '/knowledge_bases/embedding_models',
    knowledgeBaseChunkers: '/knowledge_bases/chunkers',
    knowledgeBaseContentTypes: '/knowledge_bases/supported_content_types',
    knowledgeBaseMiddlewareSchema: '/knowledge_bases/middleware/parameters_schema',
    // 通道与渠道
    channels: '/channels/',
    channelTypes: '/channels/types',
    channelItem: '/channels/{channelId}',
    channelBindings: '/channels/bindings',
    channelBindingItem: '/channels/bindings/{bindingId}',
    channelBindingCancel: '/channels/bindings/{bindingId}/cancel',
    channelStatus: '/channels/{channelId}/status',
    channelSessions: '/channels/{channelId}/sessions',
    channelChatIds: '/channels/{channelId}/chat_ids',
    channelEnable: '/channels/{channelId}/enable',
    channelDisable: '/channels/{channelId}/disable',
    // Hub 资源市场
    hubMcp: '/hub/mcp',
    hubMcpCards: '/hub/mcp/{hubId}/cards',
    hubMcpCard: '/hub/mcp/{hubId}/cards/{cardId}',
    hubMcpInstall: '/hub/mcp/{hubId}/cards/{cardId}/install',
    hubSkill: '/hub/skill',
    hubSkillCards: '/hub/skill/{hubId}/cards',
    hubSkillCard: '/hub/skill/{hubId}/cards/{cardId}',
    hubSkillInstall: '/hub/skill/{hubId}/cards/{cardId}/install',
    // SOP 标准作业流程
    sops: '/sop/',
    sopItem: '/sop/{sopId}',
    sopSchema: '/sop/schema',
    sopRuns: '/sop/runs',
    sopRunItem: '/sop/runs/{sopRunId}',
    sopRunVerdict: '/sop/runs/{sopRunId}/verdict',
    sopStartRun: '/sop/{sopId}/runs',
    // 资源 ID 直连修改
    mcpItem: '/mcp/{mcpId}',
    skillItem: '/skill/{skillId}'
  }
}
