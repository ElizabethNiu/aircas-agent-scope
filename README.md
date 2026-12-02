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
- **对话回复**：由 `public/config/index.js` 的 `mode` 决定，`mock` 为前端模拟生成，`agui` 为 AG-UI 接口（本地桩服务或真实 AgentScope 服务）返回的流式事件。

## 开发约定

- **Vue 组件**：禁止 `<script setup>`，使用 Options API 全生命周期写法；样式内联 `<style lang="scss" scoped>`。
- **状态管理**：通用 store 写在 `src/store/index.js`，业务模块写在 `src/store/module/`，通过 `this.$store` 访问。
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

前端通过 AG-UI 协议直接对接 AgentScope 智能体服务，全局接口读取与请求辅助能力位于 `src/apis/`，运行时配置文件位于 `public/config/index.js`，对话页专属接口位于 `src/views/ChatManage/apis/`，对话页按 SSE 事件流实时渲染回复与工具调用过程。

**配置方式**：直接修改 `public/config/index.js`。该文件会在构建时原样复制到 `dist/config/index.js`，部署后修改无需重新打包；`index.html` 会在应用入口之前加载它。

| 字段 | 说明 |
|------|------|
| `mode` | `mock`（对话回复走前端模拟）或 `agui`（AG-UI 接口）；当前默认 `agui` |
| `baseUrl` | 服务根地址，当前默认 `http://localhost:8099`（本地桩服务）；直连真实服务时改为其根地址 |
| `aguiPath` | 对话端点，默认 `/ag-ui`，需与服务端路径一致 |
| `sessionBaseUrl` | 会话管理 REST 前缀，后端就绪后填写 |
| `timeout` | 请求超时时间（毫秒），默认 `60000` |
| `token` | 可选鉴权 Token；生产环境建议由后端代理鉴权，避免在浏览器暴露 |
| `extendedApiEnabled` | 扩展 API 总开关，默认 `false`；改为 `true` 后页面才会真正拉取真实平台数据 |
| `userId` | 2.0 智能体服务的多租户标识，非空时自动附加 `X-User-ID` 请求头 |
| `endpoints` | 全部已知 AgentScope 端点的路径表，路径中的 `{xxx}` 为占位符 |

仅当模式为 `agui` 且填写了服务地址时对话才走真实接口；页面列表数据由 `extendedApiEnabled` 单独控制，两者不可用时均回退到页面默认展示数据。`public/` 下的文件可被浏览器直接访问，不得存放真实密码、私钥等敏感信息。

**对话请求**：`POST {BASE_URL}/ag-ui`，请求体为 AG-UI `RunAgentInput`（`threadId` 为会话 ID、`runId` 每次唯一、`messages` 为历史消息），输入框所选智能体/技能/模型通过 `forwardedProps` 透传。

**支持的 SSE 事件**：`TEXT_MESSAGE_CONTENT` 增量文本、`TOOL_CALL_START/ARGS/END/RESULT` 工具调用过程、`RUN_ERROR` 错误、`RUN_FINISHED` 完成；事件结构兼容大小写与下划线/驼峰字段。切换会话或点击停止按钮会中止当前流。

**会话管理**：`src/views/ChatManage/apis/session.js` 预留了项目/会话/历史消息的 REST 调用入口（配置 `sessionBaseUrl` 后启用）；2.0 服务的会话与消息历史也可通过 `endpoints.serviceSessions` / `endpoints.serviceMessages` 拉取，由 `src/apis/platformData.js` 统一接入。项目目录暂无官方端点，保留页面默认数据。

### 预置的 AgentScope 接口

AgentScope 官方存在**两套互不兼容的服务体系**：Runtime v1.x（`agentscope-runtime`，示例端口 8090）与 2.0 智能体服务（Agent Service，示例端口 8000）。除已接入的 `POST /ag-ui` 外，两套体系已知的端点路径已全部预置在 `public/config/index.js` 的 `endpoints` 中，并由 `src/apis/agentscope.js` 提供 URL 构造与请求函数。

> **默认展示页面数据**：各页面已接入这些接口，`extendedApiEnabled` 为 `false` 时请求类函数直接返回 `null`，页面展示内置默认数据；把该开关改为 `true`（同时保持 `mode: 'agui'` 与 `baseUrl` 非空）即会拉取真实数据覆盖。仅返回 URL 的函数不受开关影响，也不发起请求。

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

**AgentScope 2.0 智能体服务**

| 端点（方法） | 配置键 | 对应页面 / 用途 |
|--------------|--------|-----------------|
| `POST /chat` | `serviceChat` | 对话：触发一次 chat 运行 |
| `GET /sessions/{sessionId}/stream` | `serviceStream` | 对话：订阅会话 SSE 事件流，支持回放与多订阅者 |
| `GET/POST/PATCH/DELETE /sessions` | `serviceSessions` | 项目管理：会话 CRUD 与模型绑定 |
| `GET /sessions/{sessionId}/messages` | `serviceMessages` | 对话：拉取消息历史 |
| `GET/POST/PATCH/DELETE /agent` | `agents` | 智能体管理 |
| `GET /credential/schemas`、`/credential` | `credentialSchemas` / `credentials` | 凭证表单 Schema 与配置管理 |
| `GET /model?provider=<name>` | `models` | 模型管理：候选模型与 ModelCard |
| `/schedule`、`/schedule/{scheduleId}/sessions` | `schedules` / `scheduleSessions` | 任务监控：Cron 计划任务 |
| `/workspace/mcp`、`/workspace/mcp/{mcpName}` | `workspaceMcp` / `workspaceMcpItem` | MCP 服务页 |
| `/workspace/skill`、`/workspace/skill/{skillName}` | `workspaceSkill` / `workspaceSkillItem` | 技能页 |

使用约定：

- 路径中的 `{xxx}` 由 `src/apis/index.js` 的 `getEndpointPath` 替换并做 URL 编码；端点路径可在 `endpoints` 中按实际部署调整。
- 2.0 服务以 `X-User-ID` 区分租户，配置 `userId` 后由 `getHeaders()` 自动附加。
- `PATCH` / `DELETE` 类接口的资源标识传递方式以服务端 OpenAPI 规格为准，预留函数通过 `query` 或 `body` 由调用方传入，不臆造 URL 结构。
- 若对接 AgentScope Java 版，把 `aguiPath` 改为 `/agui/run` 即可。
- 实际可用端点以目标服务的 `GET /openapi.json` 为准（部分端点需服务端显式开启）。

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
