<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu } from '@lucide/vue'
import Button from '../components/ui/button/Button.vue'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const route = useRoute()
const pointer = ref(false)
const open = ref(false)
watch(() => route.fullPath, () => { open.value = false })
</script>

<template>
  <div
    class="layout"
    :class="{ compact: route.hash === '#compact', pointer }"
    @pointerdown.capture="pointer = true"
    @keydown.capture="pointer = false"
  >
    <Button class="menu-toggle" aria-controls="sidebar" :aria-expanded="open" @click="open = !open">
      <Menu class="icon" aria-hidden="true" /> Jasmine
    </Button>
    <div id="sidebar">
      <AppSidebar />
    </div>
    <main :aria-label="String(route.meta.title)">
      <AppHeader />
      <slot />
    </main>
  </div>
</template>

<style scoped lang="scss">
.layout {
  display: grid;
  grid-template-columns: 282px minmax(0, 1fr);
  min-height: 100vh;

  @media (prefers-reduced-motion: no-preference) {
    transition: grid-template-columns .18s ease;
  }

  &.compact { grid-template-columns: 64px minmax(0, 1fr); }
}

.menu-toggle { display: none; }

@media (max-width: 900px) {
  .layout { display: block; }
  .menu-toggle {
    display: flex;
    gap: 10px;
    margin: 14px 20px;
    padding: 8px 13px;
    border: 1px solid var(--line);
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;

    &[aria-expanded=false] + #sidebar { display: none; }
  }
}
</style>
