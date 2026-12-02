/**
 * 资源管理页面接口出口
 * 智能体、多智能体团队、技能、MCP、模型与任务监控共用本入口；
 * 统一导出平台数据加载与缓存清理能力，页面不直接依赖全局接入层。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:38:22
 */
export {
  loadPlatformData,
  clearPlatformDataCache
} from '@/apis/platformData'
