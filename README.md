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

# 启动开发服务器
npm run dev        # http://localhost:5173

# 构建生产包
npm run build

# 本地预览构建产物
npm run preview
```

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
├── views/                   各业务页面（对话 / 项目 / 资源 / 监控 / 总览 / 关于）
├── components/              公共组件（PageHeader / StatCards / StatusTag）
├── store/                   Pinia 入口与业务模块（app / chat）
├── data/mock.js             演示数据
└── style/                   全局样式与主题（theme/）
```

## 主题与数据说明

- **主题体系**：三套主题通过 `html[data-theme]` 切换。`src/style/theme/_tokens.scss` 为色值唯一数据源，`_mixins.scss` 派生 Element Plus 完整色阶，`theme/index.scss` 统一输出语义变量与 Element Plus 设计令牌，保证自定义组件、el 组件与 Echarts 图表同源换肤。
- **演示数据**：当前各页面使用 `src/data/mock.js` 中的演示数据，对话回复为模拟生成；接入真实 AgentScope API 时以该数据形状作为契约替换。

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

前端直接对接 AgentScope 提供的 API：用户输入经智能体解析后返回结构化结果，前端按约定校验并执行。

- 服务端地址与鉴权按部署环境配置。

## 说明

本项目为基于 AgentScope 的智能平台产品前端代码，直接对接 AgentScope API 完成自然语言理解与指令解析，支持内网私有化部署。
