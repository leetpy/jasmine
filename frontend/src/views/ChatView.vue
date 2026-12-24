<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ImageThumbnail from '../components/chat/ImageThumbnail.vue'
import ChatComposer from '../components/chat/ChatComposer.vue'
import { useChat, type Draft } from '../composables/useChat'

const { current, send } = useChat()
const route = useRoute()
const router = useRouter()

// A deleted or expired demo thread can still appear in browser history.
watch(() => route.query.thread, id => {
  if (route.name === 'chat' && id && !current.value) {
    router.replace({ name: 'chat', hash: route.hash })
  }
}, { immediate: true })

const log = ref<HTMLElement>()
const workspace = ref<HTMLElement>()

async function submit(draft: Draft) {
  await send(draft)
  await nextTick()
  if (log.value) log.value.scrollTop = log.value.scrollHeight
  workspace.value?.querySelector('textarea')?.focus()
}
</script>

<template>
  <section ref="workspace" class="chat" :class="{ active: current }">
    <div v-if="current" :key="current.id" ref="log" class="messages" role="log" aria-label="当前对话">
      <template v-for="(turn, index) in current.turns" :key="index">
        <div class="question">
          <div v-if="turn.images?.length" class="images">
            <ImageThumbnail v-for="(file, index) in turn.images" :key="index" :file="file" />
          </div>
          <div v-if="turn.question">{{ turn.question }}</div>
        </div>
        <div class="answer">
          {{ turn.answer }}
          <ol v-if="turn.items">
            <li v-for="[title, detail] in turn.items" :key="title"><b>{{ title }}</b>：{{ detail }}</li>
          </ol>
          <blockquote v-if="turn.quote">{{ turn.quote }}</blockquote>
          {{ turn.closing }}
        </div>
      </template>
    </div>
    <div class="chat-center">
      <div v-if="!current" class="welcome">
        <img src="/jasmine.svg" width="48" height="48" alt="" />
        <h1>今天想聊点什么？</h1>
      </div>
      <ChatComposer :key="current?.id" @send="submit" />
    </div>
  </section>
</template>

<style scoped lang="scss">
.chat {
  height:calc(100dvh - 65px); display:flex; flex-direction:column;
  align-items:center; justify-content:center; padding:0 32px 8vh;
}
.chat-center,.messages { width:min(100%,740px) }
.welcome { text-align:center }
.welcome img { margin:auto; display:block }
.welcome h1 { margin:16px 0 30px; font-size:29px; letter-spacing:-.6px; font-weight:550 }
.chat.active { padding-bottom:28px; justify-content:flex-end }

.messages { flex:1; overflow:auto; padding:34px 0; font:15px/1.8 var(--font); overflow-wrap:anywhere; white-space:pre-wrap }
.messages div { margin-bottom:26px }
.images { display:flex; flex-wrap:wrap; gap:8px; justify-content:flex-end }
.images + div { margin-top:8px }
.question { width:fit-content; max-width:80%; margin-left:auto; background:#f3f4f3; border-radius:20px; padding:10px 17px }
.answer { padding-left:42px; background:url(/jasmine.svg) no-repeat left top/28px }
@media(max-width:900px) { .chat { height:calc(100dvh - 120px); padding-inline:14px } }
@media(max-height:600px) { .chat { padding-bottom:10px } .welcome img { display:none } }
.answer ol { list-style:decimal; margin:12px 0; padding-left:24px }
.answer li { margin:6px 0 }
.answer blockquote { margin:14px 0; padding:8px 14px; border-left:3px solid #639586; background:#f5f8f6 }
.messages { scrollbar-width:thin }


.chat-center { flex: none; }
</style>
