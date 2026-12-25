import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { conversations } from '../mocks/chat'

interface Turn {
  images?: File[]
  question: string
  answer: string
  items?: [string, string][]
  quote?: string
  closing?: string
}

export interface Conversation {
  id: string
  group: string
  pinned?: boolean
  title: string
  turns: Turn[]
}

export interface Draft {
  text: string
  files: File[]
  libraries: string[]
}

export function isImage(file: File) {
  return file.type.startsWith('image/')
}

const threads = ref<Conversation[]>(structuredClone(conversations))

export function useChat() {
  const route = useRoute()
  const router = useRouter()
  const current = computed(() => route.name === 'chat'
    ? threads.value.find(thread => thread.id === route.query.thread)
    : undefined)

  function select(id?: string) {
    return router.push({ name: 'chat', query: { thread: id }, hash: route.hash })
  }

  function remove(id: string) {
    if (current.value?.id === id) select()
    threads.value = threads.value.filter(thread => thread.id !== id)
  }

  async function send({ text, files, libraries }: Draft) {
    const title = text || files[0]?.name
    if (!title) return
    const parts = files.filter(file => !isImage(file)).map(file => file.name)
    if (libraries.length) parts.unshift('知识库：' + libraries.join('、'))
    if (text) parts.push(text)
    const thread: Conversation = current.value ?? {
      id: crypto.randomUUID(),
      title: title.slice(0, 22),
      group: '今天',
      turns: [],
    }
    thread.turns.push({
      images: files.filter(isImage),
      question: parts.join('\n'),
      answer: '当前为演示模式，尚未连接模型。附件未上传，知识库未检索。',
    })
    thread.group = '今天'
    threads.value = [thread, ...threads.value.filter(item => item.id !== thread.id)]
    if (!current.value) await select(thread.id)
  }

  return { threads, current, select, remove, send }
}
