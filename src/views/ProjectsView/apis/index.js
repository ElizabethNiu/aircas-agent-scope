/**
 * 项目管理页面接口出口
 * 项目目录暂无官方端点，页面卡片使用 index.vue 内默认数据；会话列表与历史消息
 * 由共享的 ChatManage store 承载，此处统一导出本模块可复用的数据接口能力，
 * 供页面内会话预览等后续扩展使用，避免组件直接依赖全局接入层。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:38:22
 */
export {
  loadPlatformData,
  loadSessionMessages,
  clearPlatformDataCache
} from '@/apis/platformData'
