<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ChatHistory from '../components/chat/ChatHistory.vue'
import { pages } from '../router'
import AppIcon from '../components/common/AppIcon.vue'

const route = useRoute()
const selected = computed(() => pages.findIndex(page => page.name === route.name))
</script>

<template>
  <aside>
    <div class="brand">
      <img src="/jasmine.svg" width="36" height="36" alt="" />
      <span>Jasmine</span>
    </div>
    <nav aria-label="主导航">
      <div
        aria-hidden="true"
        class="selection"
        :style="{ height: 100 / pages.length + '%', transform: 'translateY(' + selected * 100 + '%)' }"
      />
      <RouterLink
        v-for="page in pages"
        :key="page.name"
        :to="{ name: page.name, hash: $route.hash }"
        :aria-label="page.title"
        :aria-current-value="page.name === 'chat' && $route.query.thread ? 'false' : 'page'"
        :title="page.title"
      >
        <AppIcon :name="page.name" />
        <span>{{ page.title }}</span>
      </RouterLink>
    </nav>
    <ChatHistory v-if="$route.name === 'chat'" />
  </aside>
</template>

<style scoped lang="scss">
aside {
  position: sticky;
  top: 0;
  padding: 20px 14px 12px;
  height: 100vh;
  overflow: auto;
  border-right: 1px solid var(--line);
}

.brand, a {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.brand {
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -.9px;
  padding: 0 8px 21px;
}

nav {
  position: relative;
  display: grid;
  grid-auto-rows: 1fr;
}

.selection {
  position: absolute;
  inset: 0 0 auto;
  border-radius: 8px;
  pointer-events: none;
  background: var(--accent-soft);
  opacity: 0;
}

nav:has([aria-current=page]) .selection { opacity: 1; }
.pointer .selection { transition: opacity 120ms ease; }

a {
  position: relative;
  min-height: 38px;
  padding: 6px 10px;
  border-radius: 8px;
  transition: background-color 120ms ease;

  .icon { color: var(--muted); }

  &[aria-current=page] {
    font-weight: 550;
    .icon { color: var(--ink); }
  }
  .pointer &:active { background: #191a1d12; }
}

@media (hover: hover) and (pointer: fine) {
  a:not(:active):hover { background: #191a1d0a; }
}

@media (prefers-reduced-motion: no-preference) {
  .pointer .selection {
    transition: transform 180ms var(--ease-move), opacity 120ms ease;
  }
  .icon { transition: transform 120ms var(--ease-out); }
  @media (hover: hover) and (pointer: fine) {
    a:hover .icon { transform: scale(1.05); }
  }
  .pointer a:active .icon {
    transform: scale(.95);
    transition-duration: 100ms;
  }
}

@media (min-width: 901px) {
  .compact aside {
    padding-inline: 0;
    overflow-x: hidden;
    .brand { justify-content: center; padding-inline: 0; }
    .selection { width: 40px; margin-inline: auto; }
    a { width: 40px; justify-content: center; margin-inline: auto; }
    span { display: none; }
  }
}

@media (max-width: 900px) {
  aside { position: static; height: auto; border: 1px solid var(--line); }
}
</style>
