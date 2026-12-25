<script setup lang="ts">
import { computed, ref } from 'vue'
import { Boxes, Settings, SlidersHorizontal, UserRound, X } from '@lucide/vue'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { useRoute } from 'vue-router'
import ChatHistory from '../components/chat/ChatHistory.vue'
import { pages } from '../router'
import AppIcon from '../components/common/AppIcon.vue'

const modelTypes = ['对话', 'Embedding', 'ReRank', '视觉', '语音'] as const
const modelTabs = ['全部', ...modelTypes] as const
const models: { name: string; type: typeof modelTypes[number] }[] = []

const modelGroups = modelTabs.map(tab => ({
  tab,
  items: models.filter(item => tab === '全部' || item.type === tab),
}))

const panelTitles = { models: '模型管理', general: '常规设置', profile: '用户信息' }
const panel = ref<keyof typeof panelTitles>('models')
const settings = ref<HTMLDialogElement>()
const showHistory = ref(localStorage.getItem('jasmine.showHistory') !== 'false')

function saveHistoryPreference() {
  localStorage.setItem('jasmine.showHistory', String(showHistory.value))
}

const route = useRoute()
const selected = computed(() => pages.findIndex(page => page.name === route.name))
</script>

<template>
  <aside>
    <div class="scroll">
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
      <ChatHistory v-if="showHistory && $route.name === 'chat'" />
    </div>
    <button class="settings" type="button" title="设置" aria-label="设置" aria-haspopup="dialog"
      @click="settings?.showModal()">
      <Settings class="icon" aria-hidden="true" />
    </button>
    <dialog ref="settings" aria-labelledby="settings-title" closedby="any">
      <div class="settings-layout">
        <nav aria-label="设置菜单">
          <h2 id="settings-title">设置</h2>
          <h3>账户</h3>
          <button type="button" :aria-current="panel === 'general' ? 'page' : undefined" @click="panel = 'general'">
            <SlidersHorizontal :size="17" aria-hidden="true" />常规设置
          </button>
          <button type="button" :aria-current="panel === 'profile' ? 'page' : undefined" @click="panel = 'profile'">
            <UserRound :size="17" aria-hidden="true" />用户信息
          </button>
          <h3>模型</h3>
          <button type="button" :aria-current="panel === 'models' ? 'page' : undefined" @click="panel = 'models'">
            <Boxes :size="17" aria-hidden="true" />模型管理
          </button>
        </nav>
        <section>
          <header>
            <h2>{{ panelTitles[panel] }}</h2>
            <button type="button" aria-label="关闭设置" @click="settings?.close()">
              <X class="icon" aria-hidden="true" />
            </button>
          </header>
          <TabsRoot v-if="panel === 'models'" class="model-tabs" default-value="全部">
            <TabsList class="categories" aria-label="模型分类">
              <TabsTrigger v-for="tab in modelTabs" :key="tab" :value="tab">{{ tab }}</TabsTrigger>
            </TabsList>
            <TabsContent v-for="{ tab, items } in modelGroups" :key="tab" :value="tab" class="model-list">
              <div v-for="model in items" :key="model.name">
                {{ model.name }}
              </div>
              <p v-if="!items.length">尚未配置{{ tab === '全部' ? '' : tab }}模型</p>
            </TabsContent>
          </TabsRoot>
          <label v-else-if="panel === 'general'">
            在侧边栏显示聊天记录
            <input v-model="showHistory" type="checkbox" @change="saveHistoryPreference">
          </label>
          <dl v-else class="profile">
            <dt>头像</dt>
            <dd><img src="../assets/avatar.svg" width="44" height="44" alt="用户头像" /></dd>
            <dt>用户名</dt>
            <dd>暂未获取</dd>
            <dt>邮箱</dt>
            <dd>暂未获取</dd>
          </dl>
        </section>
      </div>
    </dialog>
  </aside>
</template>

<style scoped lang="scss">
aside {
  position: sticky;
  top: 0;
  padding: 20px 14px 12px;
  height: 100dvh;
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scroll { flex: 1 1 auto; overflow: auto; }

button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  color: var(--muted);
  &:hover { background: var(--hover); color: var(--ink); }
}
.settings { flex: none; }
dialog {
  margin: auto;
  width: min(780px, 94vw);
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 16px;
  color: var(--ink);
  background: var(--surface);
  &::backdrop { background: rgb(12 15 22 / 30%); }
  .settings-layout {
    display: grid;
    grid-template-columns: clamp(118px, 25%, 196px) minmax(0, 1fr);
    height: min(500px, 84dvh);
  }
  nav {
    display: block;
    overflow: auto;
    background: var(--surface-2);
    border-right: 1px solid var(--line);
    padding: 18px 12px;
    h2 { line-height: 38px; padding-left: 10px; }
    h3 { margin: 20px 10px 6px; font-size: 12px; font-weight: 500; color: var(--muted); }
    button {
      display: flex;
      align-items: center;
      width: 100%;
      gap: 9px;
      padding: 0 10px;
      color: var(--ink);
      font-size: 14px;
      &[aria-current] { background: var(--accent-soft); font-weight: 550; }
    }
  }
  section { display: flex; flex-direction: column; overflow: auto; padding: 18px 24px; }
  header { padding-bottom: 12px; border-bottom: 1px solid var(--line); }
  .profile {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 22px 16px;
    margin: 20px 0;
    dd { margin: 0; justify-self: end; color: var(--muted); }
    img { display: block; }
  }
  .model-tabs, .model-list { display: flex; flex-direction: column; flex: 1; }
  .model-list[hidden] { display: none; }
  .model-list > div { padding: 14px 0; border-bottom: 1px solid var(--line); }
  .categories {
    display: flex;
    flex-wrap: wrap;
    gap: 0 18px;
    border-bottom: 1px solid var(--line);
    button {
      width: auto;
      height: 42px;
      font-size: 14px;
      border-radius: 0;
      &:hover { background: transparent; }
      &[data-state=active] { color: var(--ink); box-shadow: inset 0 -2px; font-weight: 600; }
    }
  }
  p { margin: auto; color: var(--muted); font-size: 14px; }
  @media (max-width: 560px) {
    nav { padding-inline: 5px; }
    nav button { padding-inline: 6px; gap: 6px; }
    section { padding-inline: 12px; }
    h2#settings-title, header h2 { font-size: 16px; }
  }
  header, label { display: flex; align-items: center; justify-content: space-between; }
  h2 { margin: 0; font-size: 19px; font-weight: 600; }
  label { margin-top: 20px; gap: 8px; cursor: pointer; }
  input { width: 17px; height: 17px; accent-color: var(--ink); cursor: pointer; }
}

@media (prefers-reduced-motion: no-preference) {
  dialog[open] {
    animation: settings-enter 180ms var(--ease-out);
    &::backdrop { animation: backdrop-enter 180ms var(--ease-out); }
  }
}

@keyframes settings-enter {
  from { opacity: 0; transform: scale(.96); }
}

@keyframes backdrop-enter {
  from { opacity: 0; }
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
    .settings { align-self: center; }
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
