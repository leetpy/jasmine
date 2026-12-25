<script setup lang="ts">
import { computed, ref } from 'vue'
import { Ellipsis, Pin, Search, Trash2 } from '@lucide/vue'
import {
  DropdownMenuRoot, DropdownMenuTrigger, DropdownMenuPortal,
  DropdownMenuContent, DropdownMenuItem,
} from 'reka-ui'
import { useChat, type Conversation } from '../../composables/useChat'

const { threads, current, select, remove } = useChat()
const search = ref('')
const pending = ref<Conversation>()
const dialog = ref<HTMLDialogElement>()
const groups = computed(() => {
  const result = new Map<string, Conversation[]>()
  const pinned: Conversation[] = []
  for (const thread of threads.value) {
    if (!thread.title.toLowerCase().includes(search.value.trim().toLowerCase())) continue
    if (thread.pinned) {
      pinned.push(thread)
      continue
    }
    const list = result.get(thread.group) ?? []
    list.push(thread)
    result.set(thread.group, list)
  }
  return pinned.length ? new Map<string, Conversation[]>([['置顶', pinned], ...result]) : result
})

function confirmRemoval(thread: Conversation) {
  pending.value = thread
  dialog.value?.showModal()
}
</script>

<template>
  <section class="history" aria-label="历史对话">
    <label class="search-chat">
      <Search class="icon" />
      <input v-model="search" type="search" placeholder="搜索对话" aria-label="搜索对话" />
    </label>
    <div id="threads">
      <p v-if="!groups.size">{{ search ? '没有匹配的对话' : '暂无历史对话' }}</p>
      <template v-for="[group, items] in groups" :key="group">
        <h2>{{ group }}</h2>
        <div v-for="thread in items" :key="thread.id" class="thread">
          <button :aria-current="current?.id === thread.id ? 'page' : undefined"
            :title="thread.title" @click="select(thread.id)">{{ thread.title }}</button>
          <button class="pin" :title="thread.pinned ? '取消置顶' : '置顶'"
            :aria-label="'置顶对话 ' + thread.title" :aria-pressed="!!thread.pinned"
            @click="thread.pinned = !thread.pinned">
            <Pin :size="15" :fill="thread.pinned ? 'currentColor' : 'none'" />
          </button>
          <DropdownMenuRoot :modal="false">
            <DropdownMenuTrigger class="more" :aria-label="thread.title + '的更多操作'">
              <Ellipsis :size="18" />
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent class="thread-actions" align="end" :side-offset="4">
                <DropdownMenuItem class="delete-thread" @select="confirmRemoval(thread)">
                  <Trash2 class="icon" />删除对话
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenuRoot>
        </div>
      </template>
    </div>
    <dialog ref="dialog" id="confirm-delete" aria-labelledby="delete-title" @close="pending = undefined">
      <h2 id="delete-title">删除对话？</h2>
      <p>将删除“{{ pending?.title }}”及其中的所有消息。此操作无法撤销。</p>
      <form method="dialog">
        <button autofocus>取消</button>
        <button value="delete" @click="pending && remove(pending.id)">删除</button>
      </form>
    </dialog>
  </section>
</template>

<style scoped lang="scss">
.history { margin-top:18px; padding-top:18px; border-top:1px solid var(--line) }
.search-chat {
  display:flex; align-items:center; gap:8px;
}
.search-chat {
  height:36px; padding:0 11px; background:var(--surface-2);
  border-radius:9px; color:var(--muted); font-size:13px;
}
.search-chat input { width:100%; min-width:0; outline:none; color:var(--ink) }
.search-chat:focus-within { box-shadow:0 0 0 1px #98ada6 }
#threads h2 { font:500 12px var(--font); color:#83858a; margin:24px 10px 8px }
#threads .thread > button:first-child {
  display:block; width:100%; text-align:left; white-space:nowrap; overflow:hidden;
  text-overflow:ellipsis; padding:8px 10px; border-radius:8px; font-size:13px;
}
.thread:hover { background:var(--hover) }
.thread:has([aria-current]) { background:var(--accent-soft) }
@media(min-width:901px) { .compact .history { display:none } }
.thread { display:flex; align-items:center; border-radius:8px }
.thread > button:first-child { min-width:0 }
.thread :is(.pin, .more) {
  flex:none; display:grid; place-items:center; width:28px; height:28px;
  border-radius:6px; opacity:0; color:var(--muted);
}
.more { margin-right:5px }
.thread:hover :is(.pin, .more),.thread:focus-within :is(.pin, .more),
.thread .more[aria-expanded=true],.thread .pin[aria-pressed=true] { opacity:1 }
.pin:hover,.more:hover,.more[aria-expanded=true] { background:#0001; color:var(--ink) }
@media(hover:none) { .thread :is(.pin, .more) { opacity:1 } }
.thread-actions,#confirm-delete {
   background:white; color:var(--ink); border:1px solid var(--line);
  box-shadow:0 6px 25px #191a1d17; font:14px/1.5 var(--font);
}
.thread-actions {  margin:0; width:156px; border-radius:12px; padding:5px }
.thread-actions .delete-thread {
  display:flex; align-items:center; gap:9px; padding:9px 12px; width:100%; border-radius:8px;
}
.delete-thread { color:#c52d32 }
.delete-thread[data-highlighted] { background:#fef2f2 }
#confirm-delete { inset:0; margin:auto; width:min(390px,92vw); border-radius:18px; padding:24px }
#confirm-delete::backdrop { background:#15161840 }
#confirm-delete h2 { font-size:18px; font-weight:600 }
#confirm-delete p { color:var(--muted); margin:12px 0 24px; overflow-wrap:anywhere }
#confirm-delete form { display:flex; justify-content:flex-end; gap:10px }
#confirm-delete button { padding:7px 17px; border-radius:9px; border:1px solid var(--line) }
#confirm-delete button[value=delete] { background:#cf3232; color:white; border-color:transparent }

.search-chat input { background: transparent; font: inherit; padding: 0; border: 0; }
.thread-actions .delete-thread { cursor: pointer; outline: none; }
#confirm-delete h2 { margin: 0; }
#threads p { padding: 0 10px; color: var(--muted); font-size: 13px; }
</style>
