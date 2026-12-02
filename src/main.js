import { createApp, markRaw } from 'vue'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import App from '@/App.vue'
import router from '@/router'
import { pinia, useCommonStore, useAppStore, useChatStore, useLoginStore } from '@/store'
import componentsRegister from '@/components/register'
import './style/index.scss'

// 创建应用实例
const app = createApp(App)

// 注册 Element Plus、图标、通用组件、Pinia 与路由
app.use(ElementPlus)

// 全量注册 Element Plus 图标，业务页面无需逐个 import 与局部注册
Object.entries(ElementPlusIconsVue).forEach(([name, component]) => {
  app.component(name, component)
})

app.use(componentsRegister)
app.use(pinia)

// 恢复登录状态后再初始化路由，确保首次访问时守卫可正确判断
const loginStore = useLoginStore()
loginStore.restoreSession()
app.use(router)

// 按规范将 store 聚合挂载到 this.$store：通用 store 挂顶层，业务模块按模块名挂载
const store = markRaw({
  ...useCommonStore(),
  app: useAppStore(),
  chat: useChatStore(),
  login: loginStore
})
app.config.globalProperties.$store = store

app.mount('#app')
