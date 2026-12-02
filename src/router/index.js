import { createRouter, createWebHashHistory } from 'vue-router'
import LayoutIndex from '../layout/index.vue'
import OverviewView from '../views/OverviewView.vue'
import PlaceholderView from '../views/PlaceholderView.vue'

/**
 * 路由表
 * LayoutIndex 作为布局父级承载侧边栏与顶栏，各导航项作为其子路由渲染到内容区
 * 采用 hash 历史模式，满足内网私有化部署下无需服务端路由配置的要求
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:11:45
 */
const routes = [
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
        component: PlaceholderView,
        meta: { title: '对话' }
      },
      {
        path: 'projects',
        name: 'projects',
        component: PlaceholderView,
        meta: { title: '项目管理' }
      },
      {
        path: 'agents',
        name: 'agents',
        component: PlaceholderView,
        meta: { title: '智能体' }
      },
      {
        path: 'skills',
        name: 'skills',
        component: PlaceholderView,
        meta: { title: '技能' }
      },
      {
        path: 'mcp',
        name: 'mcp',
        component: PlaceholderView,
        meta: { title: 'MCP 服务' }
      },
      {
        path: 'models',
        name: 'models',
        component: PlaceholderView,
        meta: { title: '模型管理' }
      },
      {
        path: 'about',
        name: 'about',
        component: PlaceholderView,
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

export default router
