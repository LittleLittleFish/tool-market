<template>
  <div>
    <h1>{{ pageTitle }}</h1>
    <p class="warn">{{ pageHint }}</p>
    <div v-if="statusChecked && !canPublish" class="guard">
      <h2>{{ guardTitle }}</h2>
      <p>{{ guardText }}</p>
      <NuxtLink v-if="sellerStatus === 'none'" to="/seller/apply">去申请卖家身份</NuxtLink>
      <NuxtLink v-else to="/seller">返回卖家中心</NuxtLink>
    </div>
    <div class="editor">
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
        <label>类型
          <select v-model="form.product_type">
            <option value="tool">工具</option>
            <option value="tutorial">教程</option>
            <option value="bundle">合集</option>
          </select>
        </label>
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
                placeholder="例如：链接:https://pan.baidu.com/... 提取码:fuot 复制这段内容后打开百度网盘手机App，操作更方便哦"
              />
            </label>
            <label>单独价格（元）
              <input v-model.number="resource.priceYuan" type="number" min="0.01" step="0.01">
            </label>
          </div>
        </section>
        <div class="actions">
          <button type="submit" :disabled="busy || (statusChecked && !canPublish)">保存并查看列表</button>
          <button type="button" :disabled="busy || (statusChecked && !canPublish)" @click="submitAndContinue">保存并继续发布下一条</button>
        </div>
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
import { getFetchErrorMessage } from '../../../utils/fetch-error'
import { pasteClipboardImageAsMarkdown } from '../../../utils/markdown-paste'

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
const router = useRouter()
const priceYuan = ref(9.99)
const form = reactive({
  title: '',
  description: '',
  product_type: 'tool' as 'tool' | 'tutorial' | 'bundle',
  resources: [createEmptyResource()] as FormResource[],
})
const busy = ref(false)
const msg = ref('')
const canPublish = ref(false)
const sellerStatus = ref<'approved' | 'pending' | 'rejected' | 'none'>('none')
const statusChecked = ref(false)
const publishMode = ref<'official' | 'seller' | 'none'>('none')
const previewHtml = computed(() => md.render(form.description || '在这里编写工具详情，支持标题、列表、代码块等 Markdown。'))
const pageTitle = computed(() => publishMode.value === 'official' ? '发布官方工具' : '发布工具')
const pageHint = computed(() => publishMode.value === 'official'
  ? '官方工具详情支持 Markdown，并支持直接粘贴图片；官方发布后可直接进入前台展示。'
  : '卖家发布后会先进入管理员审核，审核通过后才会在前台展示给买家。')
const guardTitle = computed(() => sellerStatus.value === 'pending' ? '卖家申请审核中' : '当前账号暂不能发布工具')
const guardText = computed(() => {
  if (sellerStatus.value === 'pending') {
    return '你的卖家申请还在审核中，审核通过后即可正常发布工具。'
  }
  if (sellerStatus.value === 'rejected') {
    return '你的卖家申请未通过，请重新申请或联系管理员。'
  }
  return '请先申请卖家身份，或使用平台官方/管理员账号进行发布。'
})

onMounted(async () => {
  try {
    const status = await $fetch<{
      canPublish: boolean
      sellerStatus: 'approved' | 'pending' | 'rejected' | 'none'
      mode: 'official' | 'seller' | 'none'
    }>('/api/seller/status')
    canPublish.value = status.canPublish
    sellerStatus.value = status.sellerStatus
    publishMode.value = status.mode
  }
  catch {
    canPublish.value = false
    sellerStatus.value = 'none'
    publishMode.value = 'none'
  }
  finally {
    statusChecked.value = true
  }
})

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

function resetForm () {
  form.title = ''
  form.description = ''
  form.product_type = 'tool'
  form.resources = [createEmptyResource()]
  priceYuan.value = 9.99
}

async function saveProduct () {
  if (statusChecked.value && !canPublish.value) {
    msg.value = guardText.value
    return null
  }
  busy.value = true
  msg.value = ''
  try {
    const r = await $fetch<{ id: number }>('/api/seller/products', {
      method: 'POST',
      body: {
        title: form.title,
        description: form.description,
        price_cents: Math.round(priceYuan.value * 100),
        product_type: form.product_type,
        resources: form.resources.map(resource => ({
          id: resource.id,
          kind: resource.kind,
          label: resource.label,
          access: resource.access,
          price_cents: Math.round(Number(resource.priceYuan) * 100),
        })),
        published: true,
      },
    })
    return r.id
  }
 catch (e: unknown) {
    msg.value = getFetchErrorMessage(e, '保存失败')
    return null
  }
 finally {
    busy.value = false
  }
}

async function submit () {
  const id = await saveProduct()
  if (!id) {
    return
  }

  const target = publishMode.value === 'official' ? '/official/products' : '/seller/products'
  await router.push({
    path: target,
    query: {
      created: '1',
      createdId: String(id),
    },
  })
}

async function submitAndContinue () {
  const id = await saveProduct()
  if (!id) {
    return
  }

  resetForm()
  msg.value = publishMode.value === 'official' ? '已保存，可继续发布下一条。' : '已提交审核，可继续发布下一条。'
  window.scrollTo({ top: 0, behavior: 'smooth' })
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
  gap: 0.25rem;
}
.warn {
  font-size: 0.9rem;
  color: #555;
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
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.resource-card {
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  padding: 0.85rem;
  background: #fafafa;
}
.msg {
  color: #b00020;
}
.guard {
  margin: 1rem 0;
  padding: 1rem;
  border: 1px solid #f0c9c9;
  background: #fff7f7;
  border-radius: 10px;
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
