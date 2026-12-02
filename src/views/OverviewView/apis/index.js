/**
 * 总览页面接口出口
 * 统一导出本模块所需的平台数据加载与缓存清理能力，页面不直接依赖全局接入层；
 * 真实端点由 src/apis/platformData.js 按数据块拉取并规范化。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:38:22
 */
export {
  loadPlatformData,
  clearPlatformDataCache
} from '@/apis/platformData'
