# 基于 AgentScope 的智能平台前端

本项目是基于 AgentScope 的智能平台产品前端代码，直接对接 AgentScope 提供的 API。

## 技术栈

| 类别 | 选型 |
|------|------|
| 框架 | Vue 3（Options API 全生命周期写法） |
| 构建 | Vite |
| 语言 | JavaScript（ES6+） |
| UI 组件库 | Element Plus |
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
- **统一状态管理**：基于 Pinia 模块化 store，组件通过 `this.$store` 访问。
- **内网私有化部署**：适配内网环境，运行期不依赖公网第三方服务。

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
