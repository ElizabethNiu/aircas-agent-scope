/**
 * 资源管理页面状态入口
 * 六个资源子页的数据按 resourceKey 内聚在 index.vue 的 data 与默认常量中，
 * 暂无跨组件共享状态；后续拆出私有组件需要共享数据时，在此用 defineStore
 * 定义页面级 store，并由 src/store/index.js 汇总挂载到 this.$store.<模块名>。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:38:22
 */
export {}
