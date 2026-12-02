import { createApp, markRaw } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { pinia, useCommonStore, useAppStore } from './store'
import './style/index.scss'

// 创建应用实例
const app = createApp(App)

// 注册 Element Plus、Pinia 与路由
app.use(ElementPlus)
app.use(pinia)
app.use(router)

// 按规范将 store 聚合挂载到 this.$store：通用 store 挂顶层，业务模块按模块名挂载
const store = markRaw({
  ...useCommonStore(),
  app: useAppStore()
})
app.config.globalProperties.$store = store

app.mount('#app')
