/**
 * 平台演示数据
 * 参考 Agent-28 的 SEED 结构，为对话、项目管理与各资源管理页提供示例数据。
 * 当前项目定位为直接对接 AgentScope API，后续接入真实接口时以本文件的数据形状为契约。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */

// 项目列表
export const projects = [
  {
    id: 'project-default',
    name: '智能体平台调研',
    directory: '/projects/agent-platform',
    description: '调研主流智能体平台的能力矩阵与架构设计',
    updated: '09-30 16:20',
    members: 4,
    expanded: true,
    workspaceFolders: ['reports', 'data'],
    workspaceFiles: [
      { path: 'README.md', type: 'file', language: 'markdown', content: '# 智能体平台调研\n\n## 目标\n对比主流平台在编排、记忆与工具调用上的差异。\n\n## 进度\n- [x] 资料收集\n- [ ] 能力矩阵输出' },
      { path: 'reports/对比报告.md', type: 'file', language: 'markdown', content: '# 平台能力对比\n\n| 平台 | 编排 | 记忆 | 工具 |\n| --- | --- | --- | --- |\n| AgentScope | 支持 | 支持 | MCP |' },
      { path: 'data/样本.json', type: 'file', language: 'json', content: '{\n  "samples": 128,\n  "categories": ["研发", "科研", "安全"]\n}' }
    ]
  },
  {
    id: 'project-satellite',
    name: '卫星事件查询展示',
    directory: '/projects/satellite-events',
    description: '高轨卫星碰撞、抵近与变轨事件的检索与展示',
    updated: '09-28 11:05',
    members: 3,
    expanded: true,
    workspaceFolders: ['reports'],
    workspaceFiles: [
      { path: 'README.md', type: 'file', language: 'markdown', content: '# 卫星事件查询展示\n\n面向高轨卫星的碰撞、抵近与变轨事件检索。' },
      { path: 'reports/事件周报.md', type: 'file', language: 'markdown', content: '# 事件周报\n\n本周共检索到 24 条事件，其中抵近事件 8 条。' }
    ]
  },
  {
    id: 'project-report',
    name: '经营分析报告',
    directory: '/projects/business-report',
    description: '基于多维数据生成周度经营分析报告',
    updated: '09-25 09:40',
    members: 2,
    expanded: false,
    workspaceFolders: [],
    workspaceFiles: [
      { path: 'report-outline.md', type: 'file', language: 'markdown', content: '# 报告大纲\n\n1. 核心指标\n2. 异常分析\n3. 下一步建议' }
    ]
  }
]

// 对话会话列表（按项目分组 / 独立对话 / 归档）
export const sessions = [
  {
    id: 'session-current',
    title: '当前协同任务',
    time: '刚刚',
    projectId: 'project-default',
    archived: false,
    mode: 'multi',
    messages: [
      { role: 'user', text: '调研三家主流智能体平台，输出一份能力对比报告。' },
      { role: 'assistant', text: '已收到任务。我将组建一个多智能体团队，按「资料检索 → 能力拆解 → 对比矩阵 → 报告生成」四步执行，并把结果写入项目工作空间。', steps: [
        { name: '主管智能体', detail: '拆解任务目标，分配子任务', status: '已完成' },
        { name: '检索专家', detail: '检索三家平台的公开资料', status: '执行中' },
        { name: '分析专家', detail: '构建能力维度对比矩阵', status: '排队中' }
      ] }
    ]
  },
  {
    id: 'session-model',
    title: '平台注册模型查询',
    time: '09-16 10:18',
    projectId: null,
    archived: false,
    mode: 'single',
    messages: [
      { role: 'user', text: '列出当前平台已注册的模型及其上下文长度。' },
      { role: 'assistant', text: '已注册模型包括 GPT-6（800K）、GPT-5（400K）、Claude Sonnet（200K）、Qwen-Max（128K）与 DeepSeek-V3（128K）。' }
    ]
  },
  {
    id: 'session-skill',
    title: 'Skill 调用统计',
    time: '09-15 15:32',
    projectId: 'project-satellite',
    archived: false,
    mode: 'single',
    messages: [
      { role: 'user', text: '统计本周 Skill 的调用成功率。' },
      { role: 'assistant', text: '本周 Skill 平均成功率 98.6%，其中文档结构化解析调用量最高。' }
    ]
  },
  {
    id: 'session-archive',
    title: '旧版系统迁移方案',
    time: '09-08 17:20',
    projectId: null,
    archived: true,
    mode: 'multi',
    messages: []
  }
]

// 单智能体
export const agents = [
  { id: 'ag-301', name: '需求解析专家', role: '产品', model: 'GPT-6', skillIds: ['sk-101'], mcpIds: [], status: '运行中', success: '98.4%' },
  { id: 'ag-302', name: '数据库工程师', role: '开发', model: 'GPT-5', skillIds: ['sk-db-001'], mcpIds: ['mcp-db'], status: '运行中', success: '99.1%' },
  { id: 'ag-303', name: '报告撰写员', role: '内容', model: 'Qwen-Max', skillIds: ['sk-103'], mcpIds: [], status: '运行中', success: '97.8%' },
  { id: 'ag-304', name: '安全审查员', role: '安全', model: 'Claude Sonnet', skillIds: ['sk-104'], mcpIds: [], status: '调试中', success: '95.2%' }
]

// 多智能体团队
export const orchestrations = [
  { id: 'or-401', name: '深度研究团队', category: '科研', mode: '主管-专家', agents: 4, topology: '分层协作', version: 'v2.3', status: '运行中', runs: '1,286', success: '97.6%', latency: '42s' },
  { id: 'or-402', name: '软件交付流水线', category: '开发', mode: '流水线', agents: 5, topology: '串并行', version: 'v1.9', status: '运行中', runs: '742', success: '96.3%', latency: '68s' },
  { id: 'or-403', name: '多源数据核验', category: '安全', mode: '辩论-裁决', agents: 3, topology: '扇入', version: 'v1.4', status: '调试中', runs: '438', success: '93.8%', latency: '31s' }
]

// 技能
export const skills = [
  { id: 'sk-101', name: '文档结构化解析', desc: '识别 PDF、Word 与图片中的结构化内容', category: '文件', version: 'v2.4.1', status: '运行中', calls: '12,860', success: '99.2%', latency: '1.2s', owner: '李昊', updated: '09-20 10:32' },
  { id: 'sk-102', name: '企业知识检索', desc: '面向企业知识库的混合检索与答案重排', category: '科研', version: 'v1.8.0', status: '运行中', calls: '8,432', success: '98.7%', latency: '820ms', owner: '周晓宁', updated: '09-19 18:20' },
  { id: 'sk-103', name: '数据分析报告', desc: '从表格数据生成洞察与可视化摘要', category: '开发', version: 'v3.1.2', status: '调试中', calls: '3,106', success: '94.8%', latency: '3.6s', owner: '陈宇', updated: '09-16 14:08' },
  { id: 'sk-104', name: '风险内容审查', desc: '识别敏感信息、越权请求与潜在合规风险', category: '安全', version: 'v1.3.5', status: '运行中', calls: '1,928', success: '97.4%', latency: '2.1s', owner: '赵明哲', updated: '09-12 09:41' },
  { id: 'sk-105', name: '数据库编程', desc: '连接关系型数据库并生成 SQL 查询', category: '开发', version: 'v1.2.0', status: '运行中', calls: '8,642', success: '99.1%', latency: '0.9s', owner: '陈曦', updated: '09-23 09:12' }
]

// MCP 服务
export const mcps = [
  { id: 'mcp-db', name: '数据库连接服务', desc: '连接关系型数据库，执行只读查询与表结构读取', category: '数据与数据库', transport: 'HTTP', endpoint: 'https://mcp.internal/db-query', tools: 6, auth: 'Token', status: '运行中', success: '99.2%', latency: '142ms', owner: '平台组' },
  { id: 'mcp-search', name: '企业知识检索 MCP', desc: '统一检索企业知识库与文档中心', category: '检索与知识', transport: 'SSE', endpoint: 'https://mcp.internal/knowledge', tools: 4, auth: 'API Key', status: '运行中', success: '98.6%', latency: '210ms', owner: '知识组' },
  { id: 'mcp-file', name: '文件读写服务', desc: '读取和写入项目工作空间中的文件', category: '文件系统', transport: 'STDIO', endpoint: 'local://filesystem', tools: 8, auth: '本地', status: '调试中', success: '96.8%', latency: '68ms', owner: '平台组' }
]

// 模型
export const models = [
  { id: 'md-505', name: 'GPT-6', provider: 'OpenAI', modality: '文本 / 图像', context: '800K', limit: '800 RPM', status: '可用', calls: '6,240', latency: '1.1s', intro: '旗舰模型，擅长长链路推理、工具编排与多模态理解。' },
  { id: 'md-501', name: 'GPT-5', provider: 'OpenAI', modality: '文本 / 图像', context: '400K', limit: '600 RPM', status: '可用', calls: '24,680', latency: '1.9s', intro: '兼顾推理质量与调用成本，适合中等复杂度节点。' },
  { id: 'md-502', name: 'Claude Sonnet', provider: 'Anthropic', modality: '文本 / 图像', context: '200K', limit: '400 RPM', status: '可用', calls: '18,420', latency: '2.1s', intro: '遵循指令能力强、输出风格克制，适合长文档归纳。' },
  { id: 'md-503', name: 'Qwen-Max', provider: 'DashScope', modality: '文本 / 图像', context: '128K', limit: '800 RPM', status: '可用', calls: '12,760', latency: '1.3s', intro: '中文语义理解与本地化表达表现突出。' },
  { id: 'md-504', name: 'DeepSeek-V3', provider: 'DeepSeek', modality: '文本', context: '128K', limit: '500 RPM', status: '降级', calls: '9,882', latency: '2.8s', intro: '代码与数学能力强，当前因供应商限流处于降级状态。' }
]

// 模型调用 API 配置
export const modelApis = [
  { id: 'api-1', name: 'OpenAI 网关', provider: 'OpenAI', endpoint: 'https://openai.pengcheng-info.cn/v1', header: 'X-Gateway-Key', secret: '••••••••', timeout: 60, temperature: 0.3, maxTokens: 16384, status: '可用' },
  { id: 'api-2', name: 'DashScope 兼容模式', provider: 'DashScope', endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1', header: 'Authorization', secret: '••••••••', timeout: 45, temperature: 0.4, maxTokens: 8192, status: '可用' }
]

// 运行任务
export const tasks = [
  { id: 'TASK-8941', name: '竞品能力分析', agent: '深度研究团队', mode: 'multi', status: '执行中', progress: 72, start: '10:28:04', duration: '01:42' },
  { id: 'TASK-8938', name: '发布风险评估', agent: '研发协作智能体', mode: 'single', status: '已完成', progress: 100, start: '10:18:32', duration: '03:16' },
  { id: 'TASK-8936', name: '周度经营报告', agent: '经营分析团队', mode: 'multi', status: '排队中', progress: 8, start: '10:12:09', duration: '--' },
  { id: 'TASK-8930', name: '异常日志归因', agent: '运维助手', mode: 'single', status: '异常', progress: 46, start: '09:58:21', duration: '02:08' }
]

// 监控数据
export const monitor = {
  overview: {
    title: '运行与监控',
    desc: '实时掌握平台任务、智能体、工具与模型的运行状况。',
    stats: [['执行中任务', '18', '当前并发'], ['今日完成', '3,824', '成功率 97.6%'], ['在线智能体', '13 / 16', '健康率 96.8%'], ['今日调用', '22.3K', '较昨日 +12.4%']]
  },
  tasks: {
    title: '任务监控',
    desc: '实时查看任务队列、执行进度与完整调用链。',
    stats: [['执行中', '18', '当前并发'], ['排队任务', '7', '平均等待 14s'], ['今日完成', '3,824', '成功率 97.6%'], ['异常任务', '12', '较昨日 -18%']]
  },
  agents: {
    title: '智能体监控',
    desc: '监控智能体健康度、负载、并发与任务质量。',
    stats: [['在线智能体', '13 / 16', '健康率 96.8%'], ['活跃会话', '42', '峰值并发 58'], ['平均负载', '63%', '资源充足'], ['平均响应', '2.4s', '下降 0.3s']]
  },
  tools: {
    title: '工具调用监控',
    desc: '分析 Skill 与 MCP 的调用量、成功率和执行瀑布。',
    stats: [['今日调用', '22.3K', '较昨日 +12.4%'], ['Skill 调用', '12.9K', '占比 57.8%'], ['MCP 调用', '9.4K', '占比 42.2%'], ['失败调用', '184', '错误率 0.82%']]
  },
  models: {
    title: '模型调用监控',
    desc: '观察模型请求、延迟、错误和供应商可用性。',
    stats: [['今日请求', '38.6K', '较昨日 +9.2%'], ['首 Token', '680ms', 'P50'], ['平均响应', '1.8s', '下降 0.2s'], ['网关错误', '0.08%', '低于阈值']]
  },
  tokens: {
    title: 'Token 监控',
    desc: '统计输入、输出与缓存 Token 的趋势和分布。',
    stats: [['今日总量', '63.8M', '较昨日 +7.6%'], ['输入 Token', '41.2M', '占比 64.6%'], ['输出 Token', '18.4M', '占比 28.8%'], ['缓存命中', '4.2M', '节省 6.6%']]
  },
  exceptions: {
    title: '异常监控',
    desc: '集中发现、定位和分析各类运行异常。',
    stats: [['未解决', '12', '严重 2 个'], ['今日新增', '28', '较昨日 -14%'], ['平均恢复', '8m 24s', '下降 2m'], ['自动恢复', '71.4%', '提升 5.2%']]
  }
}
