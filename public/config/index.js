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
  // 服务根地址：默认指向本地 AG-UI 桩服务（先执行 npm run mock:agui）
  // 方案 4（远程已部署服务）有两种接法：
  //   ① 代理转发（推荐）：保持本地址不变，启动桩服务时设置 AGUI_TARGET=https://your-host
  //      前端访问同源本机地址，远程服务无需开放 CORS，也无需改动本文件。
  //   ② 直连：把此处改为 'https://your-host'，需对方服务允许浏览器跨域访问。
  baseUrl: 'http://localhost:8099',
  // AG-UI 对话端点，默认 /ag-ui；需与桩服务的 AGUI_PATH 一致
  // 若对接 AgentScope Java 版，改为 /agui/run
  aguiPath: '/ag-ui',
  // 会话管理 REST 接口前缀，后端提供后填写，如 /api
  sessionBaseUrl: '',
  // 请求超时时间（毫秒）
  timeout: 60000,
  // 可选鉴权 Token；生产环境建议由后端代理处理鉴权，避免在浏览器暴露
  token: '',

  // 扩展 API 总开关：默认 false，页面展示内置默认数据，不发起扩展接口请求
  // 改为 true 后（保持 mode:'agui' 与 baseUrl 非空）页面会拉取真实平台数据覆盖默认数据
  extendedApiEnabled: false,
  // AgentScope 2.0 智能体服务的多租户用户标识；非空时自动附加 X-User-ID 请求头
  // 生产环境应替换为真实鉴权方案，不要在此写死真实账号凭据
  userId: '',

  // 已知 AgentScope API 端点路径（唯一配置源，src/apis 只负责读取与拼接）
  // 路径中的 {xxx} 为占位符，调用时由 src/apis 替换为实际值
  // 说明：AgentScope Runtime v1.x 与 2.0 智能体服务是两套互不兼容的服务体系，
  //       实际部署只需按所选形态使用对应分组，未使用的分组保持默认即可。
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

    // —— AgentScope 2.0 智能体服务（Agent Service，示例端口 8000）——
    // POST /chat：触发一次 chat 运行，事件由会话 SSE 流异步投递
    serviceChat: '/chat',
    // GET /sessions/{sessionId}/stream：按会话的 AgentEvent SSE 流，支持回放与多订阅
    serviceStream: '/sessions/{sessionId}/stream',
    // GET/POST/PATCH/DELETE /sessions：会话 CRUD 与模型绑定
    serviceSessions: '/sessions',
    // GET /sessions/{sessionId}/messages：分页拉取会话消息记录
    serviceMessages: '/sessions/{sessionId}/messages',
    // GET/POST/PATCH/DELETE /agent：智能体记录管理
    agents: '/agent',
    // GET/POST/PATCH/DELETE /credential：模型 provider 凭证管理
    credentials: '/credential',
    // GET /credential/schemas：凭证类型 JSON Schema，用于动态渲染表单
    credentialSchemas: '/credential/schemas',
    // GET /model?provider=<name>：候选模型与 ModelCard 声明式元数据
    models: '/model',
    // GET/POST/PATCH/DELETE /schedule：Cron 计划任务
    schedules: '/schedule',
    // GET /schedule/{scheduleId}/sessions：某计划任务产生的会话
    scheduleSessions: '/schedule/{scheduleId}/sessions',
    // GET/POST /workspace/mcp 与 DELETE /workspace/mcp/{mcpName}：工作区 MCP client
    workspaceMcp: '/workspace/mcp',
    workspaceMcpItem: '/workspace/mcp/{mcpName}',
    // GET/POST /workspace/skill 与 DELETE /workspace/skill/{skillName}：工作区 Skill
    workspaceSkill: '/workspace/skill',
    workspaceSkillItem: '/workspace/skill/{skillName}'
  }
}
