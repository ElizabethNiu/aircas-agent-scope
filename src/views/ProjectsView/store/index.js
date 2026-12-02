/**
 * 项目管理页面状态入口
 * 项目 / 会话 / 文件数据为跨页面共享状态，统一由 ChatManage 模块的 store 承载
 * 并通过 this.$store.chat 访问，本页无独立跨组件共享状态；后续拆出私有组件
 * 需要共享数据时，在此用 defineStore 定义并汇总到 src/store/index.js。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:38:22
 */
export {}
