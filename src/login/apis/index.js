/**
 * 登录接口适配层
 * 当前提供本地演示账号校验，后续可替换为 AgentScope 或统一认证接口
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 15:31:01
 */
export default {
  /**
   * 校验登录账号
   * @param {object} params 登录参数
   * @param {string} params.username 用户名
   * @param {string} params.password 密码
   * @returns {Promise<object>} 登录成功的用户信息
   */
  async login({ username, password }) {
    await new Promise(resolve => setTimeout(resolve, 500))

    if (username === 'admin' && password === '123456') {
      return {
        username: 'admin',
        name: '平台管理员',
        token: `demo-token-${Date.now()}`
      }
    }

    const error = new Error('用户名或密码错误')
    error.code = 'INVALID_CREDENTIALS'
    throw error
  }
}
