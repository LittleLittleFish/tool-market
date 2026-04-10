<template>
  <div>
    <h1>编辑工具</h1>
    <p v-if="loading">加载中…</p>
    <div v-else class="editor">
      <form @submit.prevent="submit">
        <label>标题 <input v-model="form.title" required></label>
        <label>工具详情（Markdown）
          <textarea
            ref="descriptionEl"
            v-model="form.description"
            rows="14"
            @paste="handleDescriptionPaste"
          />
        </label>
        <p class="tip">列表和详情页的产品图默认取 Markdown 详情里的第一张图片。</p>
        <label>价格（元） <input v-model.number="priceYuan" type="number" min="0.01" step="0.01" required></label>
        <section class="resources">
          <div class="resources-head">
            <h2>工具资源</h2>
            <button type="button" @click="addResource">添加资源项</button>
          </div>
          <div v-for="(resource, index) in form.resources" :key="index" class="resource-card">
            <div class="resource-row">
              <strong>资源 {{ index + 1 }}</strong>
              <button v-if="form.resources.length > 1" type="button" @click="removeResource(index)">删除</button>
            </div>
            <label>资源类型
              <select v-model="resource.kind">
                <option value="binary">可执行程序</option>
                <option value="source">源码</option>
                <option value="document">文档资料</option>
                <option value="other">其他</option>
              </select>
            </label>
            <label>资源备注（可选）
              <input v-model="resource.label" placeholder="例如：Windows 可执行程序 / Python 源码 / 使用说明">
            </label>
            <label>访问内容（可整段粘贴）
              <textarea
                v-model="resource.access"
                rows="4"
                placeholder="例如：链接:https://pan.baidu.com/... 提取码:xxxx"
              />
            </label>
            <label>单独价格（元）
              <input v-model.number="resource.priceYuan" type="number" min="0.01" step="0.01">
            </label>
          </div>
        </section>
        <button type="submit" :disabled="busy">更新</button>
      </form>

      <section class="preview">
        <h2>Markdown 预览</h2>
        <div class="preview-body" v-html="previewHtml" />
      </section>
    </div>
    <p v-if="msg" class="msg">{{ msg }}</p>
  </div>
</template>

<script setup lang="ts">
import MarkdownIt from 'markdown-it'
import { getFetchErrorMessage } from '../../../../utils/fetch-error'
import { pasteClipboardImageAsMarkdown } from '../../../../utils/markdown-paste'

const route = useRoute()
const id = route.params.id as string
const md = new MarkdownIt({
  breaks: true,
  linkify: true,
})

type FormResource = {
  id?: string
  kind: 'binary' | 'source' | 'document' | 'other'
  label: string
  access: string
  priceYuan: number
}

function createEmptyResource (): FormResource {
  return {
    kind: 'binary',
    label: '',
    access: '',
    priceYuan: 1,
  }
}

const descriptionEl = ref<HTMLTextAreaElement | null>(null)
const loading = ref(true)
const priceYuan = ref(1)
const form = reactive({
  title: '',
  description: '',
  resources: [createEmptyResource()] as FormResource[],
})
const busy = ref(false)
const msg = ref('')
const previewHtml = computed(() => md.render(form.description || '在这里编写工具详情，支持标题、列表、代码块等 Markdown。'))

async function handleDescriptionPaste (event: ClipboardEvent) {
  await pasteClipboardImageAsMarkdown(event, descriptionEl.value, form.description, (next) => {
    form.description = next
  })
}

function addResource () {
  form.resources.push(createEmptyResource())
}

function removeResource (index: number) {
  form.resources.splice(index, 1)
}

onMounted(async () => {
  try {
    const { product: p } = await $fetch<{ product: {
      id: number
      title: string
      description: string
      price_cents: number
      resources: Array<{
        id?: string
        kind: 'binary' | 'source' | 'document' | 'other'
        label: string
        access: string
        price_cents: number
      }>
    } }>(`/api/seller/products/${id}`)
    form.title = p.title
    form.description = p.description
    priceYuan.value = p.price_cents / 100
    form.resources = p.resources?.length
      ? p.resources.map(resource => ({
          id: resource.id,
          kind: resource.kind,
          label: resource.label,
          access: resource.access,
          priceYuan: resource.price_cents / 100,
        }))
      : [createEmptyResource()]
  }
  catch (e: unknown) {
    msg.value = getFetchErrorMessage(e, '加载失败')
  }
 finally {
    loading.value = false
  }
})

async function submit () {
  busy.value = true
  msg.value = ''
  try {
    const body: Record<string, unknown> = {
      title: form.title,
      description: form.description,
      price_cents: Math.round(priceYuan.value * 100),
      resources: form.resources.map(resource => ({
        id: resource.id,
        kind: resource.kind,
        label: resource.label,
        access: resource.access,
        price_cents: Math.round(Number(resource.priceYuan) * 100),
      })),
    }
    await $fetch(`/api/seller/products/${id}`, { method: 'PUT', body })
    msg.value = '已保存'
  }
 catch (e: unknown) {
    msg.value = getFetchErrorMessage(e, '保存失败')
  }
 finally {
    busy.value = false
  }
}
</script>

<style scoped>
form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.editor {
  display: grid;
  grid-template-columns: minmax(20rem, 30rem) minmax(18rem, 1fr);
  gap: 1rem;
  align-items: start;
}
label {
  display: flex;
  flex-direction: column;
  font-size: 0.9rem;
}
.tip {
  margin: -0.35rem 0 0;
  color: #666;
  font-size: 0.85rem;
}
.resources {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.resources-head,
.resource-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}
.resource-card {
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  padding: 0.85rem;
  background: #fafafa;
}
.msg {
  color: #0a0;
}
.preview {
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  padding: 1rem;
}
.preview-body {
  line-height: 1.6;
}
.preview-body :deep(h2),
.preview-body :deep(h3) {
  margin-top: 1rem;
}
@media (max-width: 900px) {
  .editor {
    grid-template-columns: 1fr;
  }
}
</style>
