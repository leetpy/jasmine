import { ref } from 'vue'

export type Kind = 'skill' | 'mcp'

export function createTool(kind: Kind) {
  return {
    kind, title: '', name: '', description: '', instructions: '', enabled: true,
    transport: 'Streamable HTTP', url: '', headers: '', command: '', args: '', env: '',
  }
}

export const tools = ref([
  ...([
    ['document-summary', '文档摘要', '阅读长篇文档时，提炼核心观点与关键数据。', '按主题分组，列出关键结论，并标注原文出处。'],
    ['meeting-notes', '会议纪要', '将会议记录整理为决议和待办事项。', '概括讨论内容，按负责人列出任务和截止日期。'],
    ['translate-zh-en', '中英互译', '翻译中英文资料，保留专业术语与原文格式。', '判断原文语言，翻译为另一种语言，保留标题层级和表格。'],
  ] as const).map(([name, title, description, instructions], i) => ({
    ...createTool('skill'), name, title, description, instructions, enabled: i !== 2,
  })),
  { ...createTool('mcp'), name: '知识库检索', url: 'https://docs.example.com/mcp' },
  { ...createTool('mcp'), name: '本地文件', transport: 'stdio', command: 'node', args: 'files.mjs', enabled: false },
])
