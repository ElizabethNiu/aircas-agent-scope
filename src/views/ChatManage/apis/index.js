/**
 * 对话管理页面接口出口
 * 聚合本页面的 AG-UI 流式客户端与会话 REST 适配层，供页面 store 统一导入
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:44:36
 */
export { buildRunAgentInput, normalizeEvent, streamAguiChat, createId } from '@/views/ChatManage/apis/agui'
export {
  fetchProjects,
  fetchSessions,
  fetchMessages,
  createSession as createRemoteSession,
  updateSession as updateRemoteSession,
  deleteSession as deleteRemoteSession
} from '@/views/ChatManage/apis/session'
export {
  isApiEnabled,
  isSessionApiEnabled
} from '@/apis'
