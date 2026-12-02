/**
 * 应用运行时配置
 * 本文件由 public 原样输出到 dist/config/index.js，部署后可直接修改，无需重新打包。
 * 在 index.html 中通过普通 script 于入口脚本之前加载，供 src/apis 读取。
 * 注意：public 中的内容可被浏览器访问，禁止存放真实密码、私钥等敏感信息。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 15:00:37
 */
window.__AGENTSCOPE_CONFIG__ = {
  // 运行模式：mock（演示数据） | agui（对接 AgentScope AG-UI 接口）
  mode: 'mock',
  // AgentScope 服务根地址，如 http://localhost:8090
  baseUrl: '',
  // AG-UI 对话端点，默认 /ag-ui
  aguiPath: '/ag-ui',
  // 会话管理 REST 接口前缀，后端提供后填写，如 /api
  sessionBaseUrl: '',
  // 请求超时时间（毫秒）
  timeout: 60000,
  // 可选鉴权 Token；生产环境建议由后端代理处理鉴权，避免在浏览器暴露
  token: ''
}
