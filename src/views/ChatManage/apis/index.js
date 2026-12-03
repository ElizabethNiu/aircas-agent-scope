/**
 * 对话管理页面接口出口
 * 按规范只做引用转发：所有 AgentScope 接口统一定义在 src/apis/agentscope.js，
 * 本文件聚合对话页所需的接口与能力，供页面 store 与组件统一导入。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:44:36
 */
export {
  // 原生协议：请求构造、事件标准化与 SSE 订阅
  createId,
  buildChatInput,
  normalizeNativeEvent,
  streamSessionEvents,
  // 会话 REST 页面适配
  fetchProjects,
  fetchSessions,
  fetchMessages,
  createSession,
  updateSession,
  deleteSession,
  // 会话与聊天底层接口
  createServiceSession,
  patchServiceSession,
  deleteServiceSession,
  triggerServiceChat,
  interruptServiceSession,
  fetchServiceStatus
} from '@/apis/agentscope'
export {
  isApiEnabled,
  isExtendedApiEnabled,
  isSessionApiEnabled,
  getUserId
} from '@/apis'
