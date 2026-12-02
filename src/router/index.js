import { createRouter, createWebHashHistory } from 'vue-router'
import LayoutIndex from '@/layout/index.vue'
import OverviewView from '@/views/OverviewView/index.vue'
import ChatManage from '@/views/ChatManage/index.vue'
import ProjectsView from '@/views/ProjectsView/index.vue'
import ResourceView from '@/views/ResourceView/index.vue'
import MonitorView from '@/views/MonitorView/index.vue'
import AboutView from '@/views/AboutView.vue'
import LoginView from '@/login/index.vue'
import { useLoginStore } from '@/login/store'

/**
 * 路由表
 * LayoutIndex 作为布局父级承载侧边栏与顶栏，各导航项作为其子路由渲染到内容区
 * 采用 hash 历史模式，满足内网私有化部署下无需服务端路由配置的要求
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { title: '登录', public: true }
  },
  {
    path: '/',
    component: LayoutIndex,
    redirect: '/overview',
    children: [
      {
        path: 'overview',
        name: 'overview',
        component: OverviewView,
        meta: { title: '总览' }
      },
      {
        path: 'chat',
        name: 'chat',
        component: ChatManage,
        meta: { title: '对话' }
      },
      {
        path: 'projects',
        name: 'projects',
        component: ProjectsView,
        meta: { title: '项目管理' }
      },
      {
        path: 'agents',
        name: 'agents',
        component: ResourceView,
        meta: { title: '智能体', resource: 'agents' }
      },
      {
        path: 'orchestrations',
        name: 'orchestrations',
        component: ResourceView,
        meta: { title: '多智能体团队', resource: 'orchestrations' }
      },
      {
        path: 'skills',
        name: 'skills',
        component: ResourceView,
        meta: { title: '技能', resource: 'skills' }
      },
      {
        path: 'mcp',
        name: 'mcp',
        component: ResourceView,
        meta: { title: 'MCP 服务', resource: 'mcps' }
      },
      {
        path: 'models',
        name: 'models',
        component: ResourceView,
        meta: { title: '模型管理', resource: 'models' }
      },
      {
        path: 'monitor',
        name: 'monitor',
        component: MonitorView,
        meta: { title: '运行与监控', monitorKey: 'overview' }
      },
      {
        path: 'monitor/tasks',
        name: 'task-monitor',
        component: ResourceView,
        meta: { title: '任务监控', resource: 'tasks' }
      },
      {
        path: 'about',
        name: 'about',
        component: AboutView,
        meta: { title: '关于平台' }
      }
    ]
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHashHistory(),
  routes
})

/**
 * 全局前置守卫
 * 未登录访问业务页面时跳转登录页，已登录访问登录页时跳转总览页
 * @param {object} to 目标路由
 * @returns {object|undefined} 重定向地址或继续导航
 */
router.beforeEach(to => {
  const loginStore = useLoginStore()
  if (!loginStore.isLoggedIn && !to.meta.public) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (loginStore.isLoggedIn && to.name === 'login') {
    return { name: 'overview' }
  }
})

export default router
