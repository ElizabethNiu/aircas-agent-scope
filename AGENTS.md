# AGENTS.md

> 本文件是 AI 编码助手（Codex、GitHub Copilot、Cursor 等）的**项目级开发规范入口**。
> 开始任何编码任务前，请先阅读并严格遵守本文件引用的权威规范。

## 权威规范（必须遵循）

- **前端开发规范**：[`docs/前端开发规范.md`](./docs/前端开发规范.md) —— 代码风格、目录结构、组件写法、命名、注释、样式、状态管理等全部约定。
- **Git 提交规范**：[`docs/GIT_COMMIT.md`](./docs/GIT_COMMIT.md) —— 提交信息格式与流程约定。

## 核心强制约束（速查）

> 以下为最高优先级约束，任何代码生成都必须遵守。完整说明见 `docs/前端开发规范.md`。

1. **技术栈**：Vue 3 + Vite + JavaScript + Element Plus + Pinia + SCSS。
2. **禁止 `<script setup>`**，统一使用 Options API 全生命周期写法（`export default { data/computed/methods/mounted/beforeUnmount }`）。
3. **组件内部结构顺序**：`<template>` 置顶 → `<script>` 居中 → `<style>` 置底，禁止颠倒。
4. **组件样式内联**在 `<style lang="scss" scoped>` 中，即使超长也不抽出为独立文件。
5. **全局通用样式**统一写到 `src/style/index.scss`，并在 `main.js` 引用。
6. **禁止无意义的函数/文件拆分**，拆分必须基于真实的可读性、复用或职责边界。
7. **状态管理用 Pinia**：跨页面共享状态写在 `src/store/index.js` 或 `src/store/module/`；页面专属状态写在页面文件夹的 `store/index.js`，由全局 store 汇总后通过 `this.$store` 访问。
8. **命名**：组件 PascalCase，其他文件 kebab-case/小驼峰；常量全大写；CSS 类名 kebab-case。
9. **注释**：函数/组件/关键逻辑必须带中文注释，含 `@author`、`@since` 及参数/返回值说明。
10. **模板规范**：`v-for` 必须绑唯一 `key`（禁用索引）；模板内禁复杂表达式；禁止 `v-if` 与 `v-for` 同标签。
11. **Props**：必须完整定义类型、默认值与校验。
12. **页面级目录为强约束**：`src/views/` 下需要继续拆分的页面必须改为独立文件夹，并完整包含 `index.vue`、`components/`、`apis/index.js`、`assets/`、`store/index.js`、`utils/index.js`、`models/`。目录与文件名不得自行改名；页面私有组件、请求、状态、方法和模型不得散落到全局目录。完整说明见 `docs/前端开发规范.md` 3.5。
13. **`src` 内部引用统一使用 `@/` 别名**：Vite 与 `jsconfig.json` 均已配置 `@` 指向 `src`；所有 JS/Vue 模块引用必须写成 `@/...`，禁止使用 `./`、`../` 或多层 `../../`，避免目录层级变化导致引用失效。
14. **禁止全局演示数据目录**：项目不设 `src/data/`，不得新建全局 `mock.js`。页面默认展示数据必须内聚在页面自身（`.vue` 的 `<script>` 常量，或跨页面共享状态的页面模块 `store/index.js`）；真实数据统一由 `src/apis/platformData.js` 按数据块拉取并覆盖，接口未启用或某块请求失败时回退默认数据，不得让页面白屏。

## 项目上下文（速览）

- 项目：基于 AgentScope 的智能平台产品前端，直接对接 AgentScope API。
- 页面：总览、对话、项目管理、智能体、多智能体团队、技能、MCP、模型、运行监控、任务监控、关于。
- 运行时配置：统一放在 `public/config/index.js`，部署后可直接修改。
- 内网私有化部署，运行期零公网第三方依赖。

## 约定

- 所有输出、注释、提交信息一律使用**中文**。
- 修改代码前，先阅读 `docs/前端开发规范.md` 对应章节，确保符合规范。
- 完成任务后，如需提交，遵循 `docs/GIT_COMMIT.md`，并在提交前**主动询问**是否执行 git 提交推送。
