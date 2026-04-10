<template>
  <div>
    <h1>我的权益</h1>
    <p class="sub">仅展示已支付订单或有效会员所关联的资源信息，包括整段网盘访问内容和源码地址。</p>
    <p v-if="pending">加载中…</p>
    <ul v-else class="list">
      <li v-for="(e, itemIndex) in items" :key="`${e.productId}-${e.source}-${itemIndex}`">
        <h2>{{ e.title }}</h2>
        <p><span class="lbl">来源</span>{{ e.source === 'purchase' ? '购买' : '会员' }}</p>
        <div v-for="(resource, index) in e.resources" :key="`${e.productId}-${e.source}-${index}`" class="block">
          <p><span class="lbl">资源</span>{{ kindText(resource.kind) }}{{ resource.label ? ` · ${resource.label}` : '' }}</p>
          <pre class="access">{{ resource.access }}</pre>
          <button type="button" class="mini" @click="copy(resource.access)">复制资源内容</button>
        </div>
      </li>
    </ul>
    <p v-if="!pending && !items.length" class="empty">暂无权益，请先购买工具或订阅会员并完成支付。</p>
  </div>
</template>

<script setup lang="ts">
const { data, pending } = await useFetch('/api/entitlements', {
  server: false,
  transform: (r: { entitlements: unknown[] }) => r.entitlements,
})
const items = computed(() => (data.value ?? []) as Array<{
  productId: number
  title: string
  source: string
  resources: Array<{
    kind: string
    label: string
    access: string
  }>
}>)

function kindText (kind: string) {
  if (kind === 'binary') {
    return '可执行程序'
  }
  if (kind === 'source') {
    return '源码'
  }
  if (kind === 'document') {
    return '文档资料'
  }
  return '其他资源'
}

function copy (t: string) {
  if (!t) {
    return
  }
  navigator.clipboard.writeText(t)
}
</script>

<style scoped>
.sub, .empty {
  color: #555;
  font-size: 0.9rem;
}
.list {
  list-style: none;
  padding: 0;
}
.list li {
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}
.lbl {
  display: inline-block;
  min-width: 3.5rem;
  color: #666;
  font-size: 0.85rem;
}
.block {
  margin: 0.75rem 0;
}
.access {
  margin: 0.35rem 0 0.5rem;
  white-space: pre-wrap;
  word-break: break-word;
  background: #f6f7f9;
  border-radius: 8px;
  padding: 0.75rem;
  font-size: 0.9rem;
}
.mini {
  font-size: 0.8rem;
}
</style>
