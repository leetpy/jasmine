<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowUp, ChevronDown, Paperclip, X } from '@lucide/vue'
import { PopoverRoot, PopoverTrigger, PopoverContent } from 'reka-ui'
import AppIcon from '../common/AppIcon.vue'
import { libraries } from '../../mocks/chat'
import ImageThumbnail from './ImageThumbnail.vue'
import { isImage, type Draft } from '../../composables/useChat'

const emit = defineEmits<{ send: [draft: Draft] }>()
const text = ref('')
const files = ref<File[]>([])
const selected = ref<string[]>([])
const picker = ref<HTMLInputElement>()
const open = ref(false)
const ready = computed(() => !!text.value.trim() || files.value.length > 0)
const label = computed(() => selected.value.length > 1
  ? selected.value.length + ' 个知识库'
  : selected.value[0] ?? '知识库')

function attach() {
  if (!picker.value?.files) return
  files.value.push(...picker.value.files)
  picker.value.value = ''
}

function submit() {
  if (!ready.value) return
  emit('send', { text: text.value.trim(), files: files.value, libraries: selected.value })
  text.value = ''
  files.value = []
  selected.value = []
  open.value = false
}

function enter(event: KeyboardEvent) {
  if (event.isComposing || event.shiftKey || event.keyCode === 229) return
  event.preventDefault()
  submit()
}
</script>

<template>
  <form class="composer" @submit.prevent="submit">
    <div class="files">
      <button v-for="(file, index) in files" :key="index" :class="{ preview: isImage(file) }" type="button"
        :aria-label="'移除 ' + file.name" :title="'移除 ' + file.name" @click="files.splice(index, 1)">
        <ImageThumbnail v-if="isImage(file)" :file="file" />
        <span v-else>{{ file.name }}</span>
        <X :size="14" />
      </button>
    </div>
    <textarea v-model="text" rows="1" placeholder="向 Jasmine 提问…" aria-label="消息"
      @keydown.enter="enter" />
    <div class="actions">
      <input ref="picker" type="file" multiple hidden @change="attach" />
      <button type="button" class="attach" title="上传附件" aria-label="上传附件" @click="picker?.click()">
        <Paperclip class="icon" />
      </button>
      <div class="kb">
        <PopoverRoot v-model:open="open">
          <PopoverTrigger type="button" :class="{ selected: selected.length }"
            :title="selected.join('、') || '选择知识库'">
            <AppIcon name="knowledge" />{{ label }}<ChevronDown class="icon" />
          </PopoverTrigger>
          <PopoverContent as-child side="top" align="start" :side-offset="8" aria-label="选择知识库">
            <div class="libraries">
              <strong>选择知识库</strong>
              <label v-for="name in libraries" :key="name">
                <input v-model="selected" type="checkbox" :value="name" />{{ name }}
              </label>
            </div>
          </PopoverContent>
        </PopoverRoot>
      </div>
      <button type="submit" class="send" aria-label="发送" :disabled="!ready">
        <ArrowUp class="icon" />
      </button>
    </div>
  </form>
</template>

<style scoped lang="scss">
.composer {
  position:relative; border:1px solid #dcdedc; border-radius:24px;
  background:white; padding:17px 14px 13px;
  box-shadow:0 4px 16px #192e2410,0 1px 3px #192e2407;
}
.composer:focus-within { border-color:#9bafa7 }
.composer textarea {
  display:block; width:100%; padding:0 6px; font:16px/25px var(--font);
  min-height:52px; max-height:130px; resize:none; field-sizing:content; outline:none;
}
.composer textarea::placeholder { color:#979a9d }
.actions { margin-top:10px }
.composer button { justify-content:center; font-size:13px; border-radius:22px; height:36px }
.attach,.kb button { border:1px solid var(--line); padding:0 13px }
.composer .attach,.composer .send { width:36px; padding:0 }
.kb { position:relative }
.kb button .icon:last-child { width:14px }
.kb button.selected { background:#edf5f1; color:#125545; border-color:#c9dfd6 }
.libraries {
  width:210px;
  background:white; box-shadow:0 6px 30px #0001; border:1px solid var(--line);
  border-radius:15px; padding:7px; font-size:13px;
}
.libraries strong { display:block; padding:9px; color:var(--muted); font-size:12px }
.libraries label { padding:9px; cursor:pointer; border-radius:8px }
.libraries input { accent-color:#125545; appearance:auto }
.composer .actions .send:not(:disabled),.composer .send { background:var(--ink); color:white; margin-left:auto }
.composer .send:disabled { background:#d6d8d7; cursor:default }
.send .icon { stroke-width:2.3 }
.files { flex-wrap:wrap }
.files button { background:#f4f5f4; max-width:100%; padding:0 12px; margin-bottom:12px }
.files button.preview { height:auto; padding:4px 8px 4px 4px; border-radius:14px }
.files span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }

.actions, button, .files, .libraries label {
  display: flex;
  align-items: center;
  gap: 8px;
}
.composer button:not(.send):hover, .libraries label:hover { background: var(--hover); }
textarea { border: 0; color: inherit; }
.libraries input { margin: 0; }
.files { max-height: 22vh; overflow: auto; }
</style>
