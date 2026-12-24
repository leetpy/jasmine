<script setup lang="ts">
import AppLayout from './layouts/AppLayout.vue'
</script>

<template>
  <AppLayout>
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.name" class="route-entry" />
    </RouterView>
  </AppLayout>
</template>

<style>
.pointer .route-entry {
  transition: opacity 160ms var(--ease-out);
  @starting-style { opacity: 0; }
}

@media (prefers-reduced-motion: no-preference) {
  .pointer .route-entry {
    transition-property: opacity, transform;
    @starting-style { transform: translateY(4px); }
  }
}
</style>
