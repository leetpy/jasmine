import { createRouter, createWebHistory } from 'vue-router'
import ToolsView from '../views/ToolsView.vue'
import ChatView from '../views/ChatView.vue'
import EmptyView from '../views/EmptyView.vue'

// ScreenBench uses each route to preview a different unread count.
export const pages = [
  { path: '/', name: 'chat', title: '新建对话', unread: 8 },
  { path: '/knowledge', name: 'knowledge', title: '知识库', unread: 0 },
  { path: '/agents', name: 'agents', title: '智能体', unread: 100 },
  { path: '/tools', name: 'tools', title: '工具箱', unread: 99 },
] as const

export default createRouter({
  history: createWebHistory(),
  routes: pages.map(({ path, name, ...meta }) => ({ path, name, meta, component: name === 'chat' ? ChatView : name === 'tools' ? ToolsView : EmptyView })),
})
