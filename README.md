# 基于 AgentScope 的智能平台前端

本项目是基于 AgentScope 的智能平台产品前端代码，直接对接 AgentScope 提供的 API。

## 技术栈

| 类别 | 选型 |
|------|------|
| 框架 | Vue 3（Options API 全生命周期写法） |
| 构建 | Vite |
| 语言 | JavaScript（ES6+） |
| UI 组件库 | Element Plus + `@element-plus/icons-vue` |
| 路由 | vue-router（hash 历史模式） |
| 图表 | Echarts |
| 状态管理 | Pinia（模块化 store，挂载 `this.$store`） |
| 智能体平台 | AgentScope（前端直接对接其 API） |
| 样式 | SCSS（`<style lang="scss" scoped>` + 全局 `src/style/index.scss`） |

## 快速开始

```bash
# 安装依赖
npm install

# 启动本地 AG-UI 桩服务（联调对话接口，默认 http://localhost:8099）
npm run mock:agui

# 启动开发服务器
npm run dev        # http://localhost:5173

# 构建生产包
npm run build

# 本地预览构建产物
npm run preview
```

> 当前运行时配置默认走 `agui` 模式并指向本地桩服务，运行对话页前需先执行 `npm run mock:agui`。各页面自带默认展示数据，扩展接口未启用时直接显示；把 `extendedApiEnabled` 改为 `true` 后会按数据块拉取真实平台数据覆盖（详见「页面数据接入」）。若只想让对话回复走前端模拟，把 `mode` 改回 `mock` 即可。

## 核心特性

- **直接对接 AgentScope API**：前端与 AgentScope 智能体服务直接通信，完成自然语言理解与指令解析。
- **项目化对话工作台**：以项目为单位组织会话与工作空间文件，可视化展示多智能体协同执行过程。
- **平台资源统一管理**：覆盖智能体、多智能体团队、Skill、MCP 服务与模型的集中管理。
- **三套主题切换**：浅色 / 深色 / 深空蓝，Element Plus 组件与 Echarts 图表同步换肤。
- **统一状态管理**：基于 Pinia 模块化 store，组件通过 `this.$store` 访问。
- **内网私有化部署**：适配内网环境，运行期不依赖公网第三方服务。

## 系统页面功能

采用 `LayoutIndex` 作为布局父级，侧边栏与顶栏常驻，内容区由 `<router-view>` 渲染；路由使用 hash 历史模式，`/` 重定向至 `/overview`。

| 路由 | 页面 | 功能 |
|------|------|------|
| `/overview` | 总览 | 关键指标卡片、任务趋势折线图与状态分布环形图、实时任务表格 |
| `/chat` | 对话 | 三栏工作台：项目/会话侧栏、消息与输入框、协同执行面板；支持新建会话与项目、切换智能体/技能/模型、发送消息并展示分步执行过程 |
| `/projects` | 项目管理 | 项目卡片与统计、项目详情、关联会话跳转、工作空间文件树与内容预览 |
| `/agents` | 智能体 | 单智能体列表，按角色筛选，查看资源组合与运行状态 |
| `/orchestrations` | 多智能体团队 | 团队列表，展示协作模式、成员数、拓扑结构与成功率 |
| `/skills` | 技能 | Skill 列表，按类别筛选，查看版本、调用量与平均耗时 |
| `/mcp` | MCP 服务 | MCP 服务列表，展示类别、传输协议、服务地址与运行状态 |
| `/models` | 模型管理 | 模型列表，展示供应商、模态、上下文、限流与调用表现 |
| `/monitor` | 运行与监控 | 监控总览：指标卡片、趋势图、状态分布与实时任务队列 |
| `/monitor/tasks` | 任务监控 | 任务列表，按执行模式筛选，查看进度与耗时 |
| `/about` | 关于平台 | 平台定位、核心能力与技术信息 |

智能体、多智能体团队、技能、MCP、模型与任务监控页共用一套配置驱动的 `ResourceView`，包含目录树筛选、关键词搜索、状态筛选、Element Plus 表格、分页与详情抽屉。

## 目录结构

```text
src/
├── main.js                  应用入口，注册 Element Plus / Pinia / 路由
├── App.vue                  纯路由出口
├── router/index.js          路由表（hash 历史模式）
├── layout/                  布局主体、侧边栏与顶栏组件
├── views/                   各业务页面模块（详见下方「页面模块结构」）
├── components/              公共组件（PageHeader / StatCards / StatusTag）
├── store/                   Pinia 入口与业务模块（app / chat）
├── apis/                    全局接口能力、AgentScope 平台客户端与数据接入层
├── utils/                   本地 AG-UI 桩服务等通用脚本
└── style/                   全局样式与主题（theme/）
```

### 页面模块结构

凡对接接口的页面均按 `docs/前端开发规范.md` 3.5 采用「文件夹 + `index.vue`」的垂直分层：

```text
src/views/
├── ChatManage/              对话管理
├── OverviewView/           总览
├── ProjectsView/           项目管理
├── ResourceView/           智能体 / 多智能体团队 / 技能 / MCP / 模型 / 任务监控（共用）
├── MonitorView/            运行与监控
└── AboutView.vue           关于平台（纯静态内容，无接口，保持单文件）
```

每个页面模块完整包含 `index.vue`、`components/`、`apis/index.js`、`assets/`、`store/index.js`、`utils/index.js`、`models/` 七项。页面专属接口统一从本模块 `apis/index.js` 导出，内部再引用 `src/apis/platformData.js`；暂无跨组件共享状态的模块，`store/` 与 `utils/` 仅保留带规范注释的占位入口，不做无意义拆分。路由统一指向模块的 `index.vue`。

## 主题与数据说明

- **主题体系**：三套主题通过 `html[data-theme]` 切换。`src/style/theme/_tokens.scss` 为色值唯一数据源，`_mixins.scss` 派生 Element Plus 完整色阶，`theme/index.scss` 统一输出语义变量与 Element Plus 设计令牌，保证自定义组件、el 组件与 Echarts 图表同源换肤。
- **页面数据**：项目已删除全局 `src/data` 目录。各页面在自身 `index.vue` 的 `<script>` 中定义默认展示数据；对话模块因状态由多个页面共享，默认数据内聚在 `src/views/ChatManage/store/index.js`。扩展接口启用后由 `src/apis/platformData.js` 拉取真实数据并按数据块覆盖，接口不可用或某块请求失败时自动回退默认数据，页面不会白屏。
- **对话回复**：由 `public/config/index.js` 的 `extendedApiEnabled` 决定，`false` 为前端模拟生成，`true` 为 AgentScope 2.x 原生协议（`POST /chat/` + `GET /sessions/{id}/stream`）返回的流式事件。

## 开发约定

- **Vue 组件**：禁止 `<script setup>`，使用 Options API 全生命周期写法；样式内联 `<style lang="scss" scoped>`。
- **状态管理**：通用 store 写在 `src/store/index.js`，业务模块写在 `src/store/module/`，通过 `this.$store` 访问。
- **依赖管理**：新增任何 npm 依赖必须同时写入 `package.json` 与 `package-lock.json`，并实际安装到本机 `node_modules`，保证离线构建可用；`node_modules` 与离线依赖包快照不纳入 git，仓库只提交依赖清单。
- **接口分层**：所有 AgentScope 接口统一定义在 `src/apis/agentscope.js`；页面只在自身文件夹的 `apis/index.js` 中引用所需接口，不在页面 `apis/` 下重复定义同一端点。通用 REST 请求独立在 `src/apis/requestEndpoint.js`，基于 axios 发起（规避 fetch 的 4xx/5xx 不抛错、超时需手动控制、错误结构不统一、空响应解析失败等问题），由 `src/apis/index.js` 引入并导出。仅 SSE 长连接因浏览器 axios 不支持流式响应体，保留 fetch 实现。
- **代码规范**：详见 [`docs/前端开发规范.md`](./docs/前端开发规范.md)。
- **Git 提交**：详见 [`docs/GIT_COMMIT.md`](./docs/GIT_COMMIT.md)。

## AI 编码工具规范入口

项目已内置多工具共用的开发规范入口，使用对应 AI 编码工具时会被自动读取：

| 文件 | 适用工具 |
|------|----------|
| [`AGENTS.md`](./AGENTS.md) | Codex、GitHub Copilot、Cursor 及通用 Agent |
| [`CLAUDE.md`](./CLAUDE.md) | Claude Code |
| [`.cursor/rules/frontend-standards.mdc`](./.cursor/rules/frontend-standards.mdc) | Cursor |

以上入口均指向同一份权威规范 `docs/前端开发规范.md`，避免规范漂移。

## AgentScope API 对接

前端通过 **AgentScope 2.x 原生协议** 直接对接 AgentScope Agent Service（当前部署版本 2.0.11），不再依赖 AG-UI 协议中间件。所有 AgentScope 接口统一定义在 `src/apis/agentscope.js`；通用 REST 请求独立在 `src/apis/requestEndpoint.js`（基于 axios），由 `src/apis/index.js` 引入并导出配置读取与请求能力；各页面只在自身 `apis/index.js` 中引用所需接口。运行时配置文件位于 `public/config/index.js`，对话页按 AgentEvent SSE 流实时渲染回复与工具调用过程。

**配置方式**：直接修改 `public/config/index.js`。该文件构建时原样复制到 `dist/config/index.js`，部署后修改无需重新打包；`index.html` 会在应用入口之前加载它。

| 字段 | 说明 |
|------|------|
| `mode` | 保留 `mock` / `agui` 两种取值，作为真实接口启用的前提；原生 2.x 对话由 `extendedApiEnabled` 控制 |
| `baseUrl` | 服务根地址，当前默认 `http://192.168.54.52:8000` |
| `aguiPath` | 兼容字段，原生 2.x 对话不使用；仅服务端安装 AG-UI 中间件时才需要 |
| `sessionBaseUrl` | 原生会话由 `endpoints.serviceSessions` 提供，一般留空 |
| `timeout` | 普通 REST 请求超时时间（毫秒），默认 `60000`；SSE 长连接不套用该超时 |
| `token` | 可选 Bearer Token；生产环境建议由后端代理鉴权，避免在浏览器暴露 |
| `extendedApiEnabled` | 总开关，默认 `true`；开启后拉取真实平台数据并使用原生协议对话，关闭后回退默认数据与演示回复 |
| `userId` | AgentScope 2.x 默认鉴权必填的 `X-User-ID`，当前默认 `admin`，生产环境必须替换 |
| `endpoints` | 按 AgentScope 2.0.11 官方路由整理的端点路径表，路径中的 `{xxx}` 为占位符 |

`public/` 下的文件可被浏览器直接访问，不得存放真实密码、私钥等敏感信息。若浏览器跨域受限，可把 `baseUrl` 改回 `http://localhost:8099` 并启动仓库自带代理：`AGUI_TARGET=http://192.168.54.52:8000 npm run mock:agui`。

**原生对话链路**：

1. 本地会话首次发送时调用 `POST /sessions/`，请求体为 `{ agent_id, name }`，取得 `session_id`；
2. 调用 `POST /chat/`，请求体为 `{ agent_id, session_id, input }`，`input` 是 AgentScope `Msg` 结构；
3. 订阅 `GET /sessions/{sessionId}/stream?agent_id=...`，消费 AgentEvent SSE 事件；该流支持缓冲回放与多订阅者；
4. 点击停止时调用 `POST /sessions/{sessionId}/interrupt`，仅中止前端订阅不会停止服务端运行。

**已适配 SSE 事件**：`REPLY_START` / `REPLY_END`、`TEXT_BLOCK_START/DELTA/END`、`TOOL_CALL_START/DELTA/END`、`TOOL_RESULT_TEXT_DELTA` / `TOOL_RESULT_END`、`THINKING_BLOCK_DELTA`、`MODEL_CALL_END`、`HINT_BLOCK`、`REQUIRE_USER_CONFIRM` 等，统一标准化后由对话 store 渲染；未知事件保留为 `RAW`，便于后续扩展。

**会话管理**：`src/apis/agentscope.js` 使用 `endpoints.serviceSessions` / `endpoints.serviceMessages` 对接 2.x 官方会话接口，并提供页面结构的规范化封装；对话页通过 `src/views/ChatManage/apis/index.js` 引用。平台列表由 `src/apis/platformData.js` 统一规范化。官方暂无项目端点，项目目录保留页面默认数据。

### 预置的 AgentScope 接口

AgentScope 官方存在**两套互不兼容的服务体系**：Runtime v1.x（`agentscope-runtime`，示例端口 8090）与 2.x 智能体服务（Agent Service，示例端口 8000）。两套体系已知的端点路径全部预置在 `public/config/index.js` 的 `endpoints` 中，并由 `src/apis/agentscope.js` 提供 URL 构造与请求函数。2.x 分组按 [AgentScope 2.0.11 官方 Agent Service 文档](https://docs.agentscope.io/zh/versions/2.0.11/deploy/agent-service) 及其 FastAPI `/openapi.json` 整理。

> **默认展示页面数据**：`extendedApiEnabled` 为 `false` 时请求类函数直接返回 `null`，页面展示内置默认数据；改为 `true` 后会拉取真实数据覆盖。仅返回 URL 的函数不受开关影响，也不发起请求。

**AgentScope Runtime v1.x**

| 端点（方法） | 配置键 | 用途 |
|--------------|--------|------|
| `POST /process` | `process` | 原生 SSE 流式推理，需服务端用 `@app.query` 注册后才存在 |
| `POST /process/task`、`GET /process/task/{taskId}` | `processTask` / `processTaskStatus` | 提交后台流式任务并轮询结果（需 `enable_stream_task=True`） |
| `POST /compatible-mode/v1/responses` | `openaiResponses` | OpenAI Responses API 兼容端点 |
| `POST /compatible-mode/v1/chat/completions` | `openaiChat` | OpenAI Chat Completions 兼容端点 |
| `POST /stop` | `stop` | 中断当前会话运行（需服务端自行注册该路由） |
| `GET /health`、`/readiness`、`/liveness` | `health` / `readiness` / `liveness` | 服务健康与就绪探针 |
| `GET /openapi.json`、`/docs` | `openapi` / `docs` | OpenAPI 规格与文档，可用于运行时发现实际端点 |

**AgentScope 2.x 智能体服务（2.0.11）**

| 端点组 | 配置键示例 | 对应页面 / 用途 |
|--------|------------|-----------------|
| 对话与事件 | `serviceChat` / `serviceStream` / `serviceInterrupt` / `serviceStatus` | 对话页：触发运行、订阅 SSE、中断与状态查询 |
| 会话与消息 | `serviceSessions` / `serviceSessionItem` / `serviceMessages` | 项目管理与对话历史 |
| 智能体与 Schema | `agents` / `agentItem` / `agentSchemaV2` | 智能体管理与表单 Schema |
| 凭证与模型 | `credentials` / `credentialSchemas` / `models` / `ttsModels` / `embeddingModels` / `realtimeModels` | 凭证、模型、实时语音 |
| 计划任务 | `schedules` / `scheduleItem` / `scheduleSessions` | 任务监控 |
| 工作区 | `workspaceMcp` / `workspaceSkill` / `workspaceDirectories` / `workspaceFiles` | MCP、Skill、目录与文件 |
| 知识库 | `knowledgeBases` / `knowledgeBaseDocuments` / `knowledgeBaseSearch` / `knowledgeBaseChunkers` 等 | 知识库管理与检索 |
| 通道 | `channels` / `channelItem` / `channelBindings` / `channelSessions` 等 | 渠道接入 |
| Hub | `hubMcp` / `hubSkill` / `hubMcpInstall` / `hubSkillInstall` 等 | 资源市场 |
| SOP | `sops` / `sopItem` / `sopRuns` / `sopRunVerdict` 等 | 标准作业流程 |

使用约定：

- 路径中的 `{xxx}` 由 `src/apis/index.js` 的 `getEndpointPath` 替换并做 URL 编码；端点路径可在 `endpoints` 中按实际部署调整。
- 2.x 默认从 `X-User-ID` 请求头读取用户身份，配置 `userId` 后由 `getHeaders()` 自动附加；未配置时服务端返回 401。
- FastAPI 路由以带尾斜线的 `/sessions/`、`/agent/` 等为准，`endpoints` 已按 2.0.11 精确配置，避免 307 重定向导致 POST 请求体丢失。
- `PATCH` / `DELETE` 类接口的资源 ID 已按官方路径占位符配置；部分上传类接口需要 `multipart/form-data`，当前未臆造请求体格式。
- 实际可用端点以目标服务的 `GET /openapi.json` 为准（知识库、通道、SOP 等需服务端启用对应管理器）。

### 页面数据接入

`src/apis/platformData.js` 是统一的页面数据接入层：并发调用 `src/apis/agentscope.js` 中的列表接口，把不同服务体系的响应规范化为页面所需字段（兼容常见包装结构与 snake_case / camelCase 字段名），并缓存在模块内供多个页面复用。任一数据块失败只保留该块的默认数据，不影响其它数据块。

| 数据块 | 使用的接口 | 接入页面 |
|--------|------------|----------|
| 智能体 | `GET /agent` | 智能体页、总览统计与分布图、监控指标、对话页智能体选项 |
| 技能 | `GET /workspace/skill` | 技能页、对话页技能选项 |
| MCP | `GET /workspace/mcp` | MCP 服务页 |
| 模型 | `GET /model?provider=` | 模型页、对话页模型选项 |
| 任务 | `GET /schedule` | 任务监控页、运行监控页、总览任务表格、对话协同面板 |
| 会话 | `GET /sessions` | 项目管理页、对话会话侧栏 |
| 消息历史 | `GET /sessions/{id}/messages` | 切换会话时拉取历史消息 |
| 健康状态 | `GET /health` | 总览与监控的服务状态提示 |

多智能体团队与项目目录暂无官方端点，保留页面默认数据。资源页工具栏与总览页均提供「刷新数据」按钮，会清除缓存并强制重新拉取。

启用方式：把 `public/config/index.js` 的 `extendedApiEnabled` 改为 `true`（保持 `mode: 'agui'` 与 `baseUrl` 非空）；2.0 服务还需配置 `userId`。使用本地桩服务的转发模式时，这些 REST 端点会一并透传到远程服务，无需改动前端地址。

### 本地 AG-UI 桩服务

`src/utils/agui-mock-server.js` 是一个零依赖的 Node 脚本（仅用内置模块），用于在没有 AgentScope 后端服务时联调对话页。它同时提供两种工作模式：

| 模式 | 启动命令 | 说明 |
|------|----------|------|
| 本地模拟 | `npm run mock:agui` | 按 AG-UI 协议生成 SSE 事件流，包含 `RUN_STARTED`、工具调用、文本增量与 `RUN_FINISHED`，不需要 Python 环境和模型 API Key |
| 远程转发 | `AGUI_TARGET=https://your-host npm run mock:agui` | 把**任意路径与方法**的请求原样透传到已部署的 AgentScope 服务，并透传 `Authorization` 与 `X-User-ID` 头 |

前端始终访问 `http://localhost:8099`，因此**切换远程服务时无需修改 `public/config/index.js`**；由桩服务在服务端发起转发，也顺带绕过了浏览器的跨域限制。转发模式下，上节预置的 REST 端点（`/agent`、`/model`、`/workspace/mcp` 等）同样经此代理可达；本地模拟模式仅实现 `POST /ag-ui`，访问其它端点会返回 `501` 提示。服务已处理 `OPTIONS` 预检，`GET /health` 可查看当前工作模式与 `proxyAllPaths` 状态。

可选环境变量：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `8099` | 监听端口，需与 `baseUrl` 一致 |
| `AGUI_PATH` | `/ag-ui` | AG-UI 端点路径，需与 `aguiPath` 一致 |
| `AGUI_TARGET` | 空 | 远程服务根地址；为空时为本地模拟模式 |
| `MOCK_DELAY` | `60` | 本地模拟模式下事件间隔（毫秒） |

对接已部署服务时，除上表的代理转发外，也可以直接把 `baseUrl` 改成远程地址（省去桩服务），但前提是该服务允许浏览器跨域访问并返回 AG-UI SSE 事件流。

验证服务是否可用（不依赖前端）：

```bash
curl -N -X POST http://localhost:8099/ag-ui -H "Content-Type: application/json" \
  -d '{"threadId":"t1","runId":"r1","messages":[{"id":"m1","role":"user","content":"你好"}],"context":[],"tools":[],"state":{},"forwardedProps":{}}'
```

看到一串 `data: {"type":"..."}` 即表示链路通畅。

## 说明

本项目为基于 AgentScope 的智能平台产品前端代码，直接对接 AgentScope API 完成自然语言理解与指令解析，支持内网私有化部署。
