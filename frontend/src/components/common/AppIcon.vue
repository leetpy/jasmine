<script setup lang="ts">
const paths = {
  chat: 'M12 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-6 M10 14l1-4 8-8 3 3-8 8z',
  knowledge: 'M3 4v16M7 4v16M11 6v14M15 4l5 15',
  agents: 'M12 3v3 M7 6h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4 M9 12v2m6-2v2',
  tools: 'M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M8 11v3m8-3v3',
  toggle: 'M9 4v16m7-11-3 3 3 3',
  chevron: 'm9 6 6 6-6 6',
  bell: 'M18.5 10a6.5 6.5 0 0 0-13 0c0 4-1 5-2 6.5a1 1 0 0 0 .9 1.5h15.2a1 1 0 0 0 .9-1.5c-1-1.5-2-2.5-2-6.5ZM10 21q2 2 4 0M12 2v1.5',
}

defineProps<{ name: keyof typeof paths }>()
</script>

<template>
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <rect v-if="name === 'toggle'" x="3" y="4" width="18" height="16" rx="3" />
    <path :d="paths[name]" />
  </svg>
</template>
