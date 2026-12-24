<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const { unread } = defineProps<{ unread: number }>()
const label = computed(() => unread > 0 ? unread + ' 条未读消息' : '暂无未读消息')
</script>

<template>
  <div class="notification" role="img" :title="label" :aria-label="label">
    <AppIcon name="bell" />
    <span v-if="unread > 0" aria-hidden="true">{{ unread > 99 ? '99+' : unread }}</span>
  </div>
</template>

<style scoped lang="scss">
.notification {
  position: relative;
  margin-left: auto;
  margin-right: 10px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
}

.icon { width: 21px; height: 21px; }

span {
  position: absolute;
  top: -2px;
  left: 18px;
  min-width: 20px;
  padding: 0 4px;
  border: 2px solid var(--surface);
  border-radius: 12px;
  color: white;
  background: #dc2626;
  text-align: center;
  font: 650 10px/16px var(--font);
  white-space: nowrap;
}
</style>
