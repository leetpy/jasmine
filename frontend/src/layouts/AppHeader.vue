<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/common/AppIcon.vue'
import NotificationBell from '../components/common/NotificationBell.vue'
import Button from '../components/ui/button/Button.vue'

import { useChat } from '../composables/useChat'

const { current } = useChat()
const route = useRoute()
const router = useRouter()
const compact = computed(() => route.hash === '#compact')
const label = computed(() => compact.value ? '展开侧边栏' : '收起侧边栏')

function toggleSidebar() {
  router.replace({ query: route.query, hash: compact.value ? '' : '#compact' })
}
</script>

<template>
  <header>
    <Button
      class="sidebar-toggle"
      aria-controls="sidebar"
      :aria-expanded="!compact"
      :aria-label="label"
      :title="label"
      @click="toggleSidebar"
    >
      <AppIcon name="toggle" />
    </Button>
    <nav aria-label="面包屑">
      <RouterLink :to="{ name: 'chat', hash: route.hash }">首页</RouterLink>
      <AppIcon name="chevron" />
      <span :key="route.name" class="route-entry" aria-current="page">{{ current?.title ?? route.meta.title }}</span>
    </nav>
    <NotificationBell :unread="Number(route.meta.unread)" />
    <img src="../assets/avatar.svg" width="34" height="34" alt="用户头像" />
  </header>
</template>

<style scoped lang="scss">
header, nav {
  display: flex;
  align-items: center;
  gap: 10px;
}

header {
  height: 65px;
  border-bottom: 1px solid var(--line);
  padding: 0 var(--pad) 0 12px;
  font-size: 13px;
}

.sidebar-toggle {
  width: 32px;
  height: 32px;
  border-radius: 7px;
  &:hover { background: var(--accent-soft); }
  &[aria-expanded=false] .icon { transform: scaleX(-1); }
}

nav {
  min-width: 0;
  white-space: nowrap;
  span { overflow: hidden; text-overflow: ellipsis; }
  a { color: var(--muted); }
  a:hover { color: var(--ink); }
  .icon { width: 14px; color: #85878a; }
}

header > :not(nav) { flex-shrink: 0; }
img { border-radius: 50%; }

@media (max-width: 900px) {
  header { padding-inline: var(--pad); height: 50px; }
  .sidebar-toggle { display: none; }
}
</style>
