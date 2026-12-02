/**
 * 登录页面通用工具
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 15:31:01
 */

/**
 * 清理用户输入首尾空白
 * @param {string} value 原始输入
 * @returns {string} 清理后的输入
 */
export function trimInput(value) {
  return typeof value === 'string' ? value.trim() : ''
}
