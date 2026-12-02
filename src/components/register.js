import PageHeader from '@/components/PageHeader.vue'
import StatCards from '@/components/StatCards.vue'
import StatusTag from '@/components/StatusTag.vue'

/**
 * 通用组件全局注册插件
 * 集中登记 src/components 下的通用组件，在 main.js 中通过 app.use 引入后，
 * 项目内所有组件无需局部 import 即可在模板中直接使用（短横线形式）。
 * 新增通用组件时，只需在此处 import 并加入 components 映射即可。
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:46:44
 */
const components = {
  PageHeader,
  StatCards,
  StatusTag
}

const ComponentsRegister = {
  /**
   * 安装插件，将通用组件注册为全局组件
   * @param {object} app Vue 应用实例
   * @returns {void}
   */
  install(app) {
    Object.keys(components).forEach(name => {
      app.component(name, components[name])
    })
  }
}

export default ComponentsRegister
