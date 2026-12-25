<script setup lang="ts">
import { computed, ref } from 'vue'
import { Blocks, Globe, Terminal, Plus, Search, Pencil, Trash2, X } from '@lucide/vue'
import { TabsRoot, TabsList, TabsTrigger, TabsContent } from 'reka-ui'
import { createTool, tools, type Kind } from '../mocks/tools'

const tabs = { skill: '技能管理', mcp: 'MCP 服务' }
const kind = ref<Kind>('skill')
const label = computed(() => kind.value === 'skill' ? '技能' : 'MCP 服务')
const query = ref('')
const entries = computed(() => tools.value.filter(item => item.kind === kind.value))
const results = computed(() => {
  const term = query.value.trim().toLowerCase()
  return entries.value.filter(item => {
    const details = item.kind === 'skill' ? item.description : item.transport + ' ' + item.command
    return (item.name + ' ' + item.title + ' ' + details).toLowerCase().includes(term)
  })
})
const dialog = ref<HTMLDialogElement>()
const draft = ref(createTool('skill'))
const index = ref(-1)
const error = ref('')

function edit(item?: ReturnType<typeof createTool>) {
  index.value = item ? tools.value.indexOf(item) : -1
  draft.value = item ? { ...item } : createTool(kind.value)
  error.value = ''
  dialog.value?.showModal()
}

function save() {
  const item = { ...draft.value }
  const incomplete = item.kind === 'skill'
    ? !item.description
    : !(item.transport === 'stdio' ? item.command : item.url)
  if (!item.name || incomplete) {
    error.value = '请填写所有必填项，内容不能只有空格。'
    return
  }
  if (item.kind === 'skill' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.name)) {
    error.value = '技能标识只允许小写英文字母和数字，单词之间可用单个短横线连接。'
    return
  }
  if (entries.value.some(other => other !== tools.value[index.value] && other.name.toLowerCase() === item.name.toLowerCase())) {
    error.value = '该标识或名称已存在，请修改后重试。'
    return
  }
  if (item.transport === 'stdio') {
    item.url = item.headers = ''
  } else {
    item.command = item.args = item.env = ''
  }
  if (index.value < 0) tools.value.unshift(item)
  else tools.value[index.value] = item
  query.value = ''
  dialog.value?.close()
}

function remove(item: ReturnType<typeof createTool>) {
  if (window.confirm(`确定删除「${item.name}」？`)) tools.value.splice(tools.value.indexOf(item), 1)
}
</script>

<template>
  <section class="tools">
    <h1>工具箱</h1>
    <TabsRoot v-model="kind" @update:model-value="query = ''">
      <TabsList class="tabs" aria-label="工具分类">
        <TabsTrigger v-for="(title, key) in tabs" :key="key" :value="key">{{ title }}</TabsTrigger>
      </TabsList>
      <TabsContent :key="kind" :value="kind">
        <div class="bar">
          <label class="search">
            <Search class="icon" />
            <input v-model="query" type="search" :placeholder="'搜索' + label" :aria-label="'搜索' + label">
          </label>
          <button class="primary" @click="edit()"><Plus class="icon" />添加{{ label }}</button>
        </div>
        <article v-for="item in results" :key="item.name">
          <span class="tile">
            <component :is="kind === 'skill' ? Blocks : item.command ? Terminal : Globe" :size="21" />
          </span>
          <div class="info">
            <strong>{{ item.title || item.name }}</strong> <code v-if="item.title">{{ item.name }}</code>
            <p>{{ item.description || item.transport }}</p>
          </div>
          <button role="switch" :aria-checked="item.enabled" :aria-label="'启用' + item.name"
            @click="item.enabled = !item.enabled" />
          <button :aria-label="'编辑' + item.name" title="编辑" @click="edit(item)"><Pencil class="icon" /></button>
          <button :aria-label="'删除' + item.name" title="删除" @click="remove(item)"><Trash2 class="icon" /></button>
        </article>
        <p v-if="!results.length" class="empty">{{ query ? '没有匹配的结果' : '尚未添加' + label }}</p>
        <small>预览模式 · 配置仅在当前页面会话中保留，刷新后恢复示例数据。</small>
      </TabsContent>
    </TabsRoot>

    <dialog ref="dialog" aria-labelledby="editor-title">
      <form @submit.prevent="save" @input="error = ''">
        <header>
          <h2 id="editor-title">{{ index < 0 ? '添加' : '编辑' }}{{ label }}</h2>
          <button type="button" aria-label="关闭" @click="dialog?.close()"><X class="icon" /></button>
        </header>
        <label>{{ kind === 'skill' ? '技能标识' : '服务名称' }}
          <input v-model.trim="draft.name" required autofocus maxlength="64" :placeholder="kind === 'skill' ? '例如，document-summary' : '例如，知识库检索'">
        </label>
        <template v-if="kind === 'skill'">
          <label>显示名称（可选）<input v-model.trim="draft.title" maxlength="64" placeholder="例如，文档摘要"></label>
          <label>技能描述<textarea v-model.trim="draft.description" maxlength="1024" required rows="2" placeholder="说明技能的用途和触发场景" /></label>
          <label>执行指令（可选）<textarea v-model.trim="draft.instructions" rows="5" placeholder="写下执行步骤、约束和输出格式，支持 Markdown" /></label>
        </template>
        <template v-else>
          <label>传输方式
            <select v-model="draft.transport">
              <option>Streamable HTTP</option><option value="SSE">SSE（旧版兼容）</option><option value="stdio">标准输入输出（stdio）</option>
            </select>
          </label>
          <template v-if="draft.transport === 'stdio'">
            <label>启动命令<input v-model.trim="draft.command" required placeholder="node"></label>
            <label>启动参数（可选）<textarea v-model="draft.args" placeholder="每行一个参数" /></label>
            <label>环境变量（可选）<textarea v-model="draft.env" placeholder="每行一组 KEY=VALUE" /></label>
          </template>
          <template v-else>
            <label>服务地址<input v-model.trim="draft.url" type="url" required pattern="https?://.+" placeholder="https://example.com/mcp"></label>
            <label>请求头（可选）<textarea v-model="draft.headers" rows="3" placeholder="每行一组 Header: Value" /></label>
          </template>
          <small>仅供预览，请勿填写真实密钥。保存后不会连接服务或执行命令。</small>
        </template>
        <p v-if="error" role="alert">{{ error }}</p>
        <footer>
          <button type="button" @click="dialog?.close()">取消</button>
          <button class="primary">{{ index < 0 ? '添加' : '保存' }}</button>
        </footer>
      </form>
    </dialog>
  </section>
</template>

<style scoped lang="scss">
.tools { padding: 16px var(--pad) 24px; container-type: inline-size; }
h1 { margin: 0 0 8px; font-size: 26px; }
h2 { margin: 0; font-size: 19px; }
.tabs, .bar, .search, article, button, header, footer, .tile {
  display: flex; align-items: center; gap: 8px;
}
button { justify-content: center; border-radius: 8px; padding: 8px; white-space: nowrap; }
button:hover { background: var(--hover); }
.tabs {
  gap: 26px; border-bottom: 1px solid var(--line);
  button { padding: 11px 0; border-radius: 0; background: none; color: var(--muted); }
  [data-state=active] { color: var(--ink); box-shadow: 0 2px; font-weight: 600; }
}
.bar, header { justify-content: space-between; }
.bar { margin: 16px 0 4px; }
.primary { background: var(--ink); color: white; padding: 9px 15px; }
.primary:hover { background: #38393c; }
input, select, textarea, .search {
  box-sizing: border-box; width: 100%; min-width: 0; font: inherit; color: inherit;
  background: white; border: 1px solid var(--line); border-radius: 9px; padding: 9px 11px;
}
.search {
  flex: 1; color: var(--muted);
  input { padding: 0; border: none; outline: none; color: var(--ink); }
  &:focus-within { border-color: var(--muted); }
}
article {
  padding: 15px 0; border-bottom: 1px solid var(--line);
  button { color: var(--muted); }
}
.tile { width: 42px; height: 42px; border-radius: 12px; background: var(--surface-2); justify-content: center; }
.info { flex: 1; min-width: 0; padding: 0 10px; overflow-wrap: anywhere; }
code { color: var(--muted); font-size: 12px; }
strong { font-size: 15px; font-weight: 600; }
p, small { color: var(--muted); }
p { margin: 4px 0 0; font-size: 13px; }
small { display: block; margin-top: 18px; }
.empty { padding: 32px 0; text-align: center; }
[role=switch] {
  background: #ccc; width: 34px; border-radius: 20px; padding: 3px; margin-right: 10px;
  &::before { content: ''; background: white; border-radius: 50%; width: 14px; height: 14px; margin-right: auto; }
  &[aria-checked=true] { background: var(--ink); &::before { margin: 0 0 0 auto; } }
}
dialog {
  margin: auto; width: min(490px, 94vw); border: none; border-radius: 16px; color: inherit; padding: 24px;
  &::backdrop { background: rgb(12 15 22 / 30%); }
  label { display: grid; gap: 6px; margin-top: 16px; }
  textarea { resize: vertical; }
}
[role=alert] { color: #b62323; }
footer { justify-content: flex-end; margin-top: 24px; gap: 14px; }
@container (min-width: 800px) {
  .info {
    display: grid;
    grid-template-columns: 32% 1fr;
    column-gap: 16px;
    align-items: center;
    p { grid-area: 1 / 2 / 3; margin: 0; }
  }
}
@container (max-width: 560px) {
  article { gap: 2px; }
  .tile { display: none; }
  .info { padding-left: 0; }
  .primary { padding-inline: 10px; gap: 4px; }
  dialog { padding: 18px; }
}
</style>
