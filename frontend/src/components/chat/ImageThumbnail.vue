<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ file: File }>()
const src = ref('')

watch(() => props.file, (file, _, onCleanup) => {
  const url = URL.createObjectURL(file)
  src.value = url
  onCleanup(() => URL.revokeObjectURL(url))
}, { immediate: true })
</script>

<template>
  <img v-if="src" :key="src" :src="src" :alt="file.name" @error="src = ''" />
  <span v-else>{{ file.name }}</span>
</template>

<style scoped>
img { width:64px; height:64px; object-fit:cover; border-radius:10px }
span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
</style>
