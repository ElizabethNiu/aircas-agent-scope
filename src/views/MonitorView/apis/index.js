/**
 * 运行监控页面接口出口
 * 统一导出本模块所需的平台任务数据加载能力，页面不直接依赖全局接入层；
 * 监控元数据暂无官方端点，保留 index.vue 内的默认展示数据。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:38:22
 */
export { loadPlatformData } from '@/apis/platformData'
