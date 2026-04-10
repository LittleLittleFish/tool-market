<template>
  <div v-if="order" class="page">
    <div class="head">
      <div>
        <h1>订单详情</h1>
        <p class="sub">订单 #{{ order.id }} · {{ orderLabel }}</p>
      </div>
      <NuxtLink to="/account/orders">返回订单列表</NuxtLink>
    </div>

    <section class="card">
      <p><span class="lbl">状态</span>{{ statusText(order.status) }}</p>
      <p><span class="lbl">金额</span>¥{{ (order.amount_cents / 100).toFixed(2) }}</p>
      <p><span class="lbl">下单时间</span>{{ String(order.created_at || '-') }}</p>
      <p><span class="lbl">支付时间</span>{{ String(order.paid_at || '-') }}</p>
      <p><span class="lbl">支付方式</span>{{ String(order.payment_channel || '-') }}</p>
      <p><span class="lbl">支付单</span>{{ order.payment_batch_id ? `#${order.payment_batch_id}` : '单笔订单' }}</p>
    </section>

    <section v-if="Array.isArray(order.paid_resources) && order.paid_resources.length" class="card">
      <h2>已购资源</h2>
      <div v-for="(resource, index) in order.paid_resources" :key="index" class="resource">
        <p class="resource-title">{{ resourceLabel(resource) }}</p>
        <pre>{{ String(resource.access || '') }}</pre>
      </div>
    </section>
  </div>
  <p v-else>加载中…</p>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => route.params.id as string)
const { data } = await useFetch(() => `/api/orders/${id.value}`, {
  server: false,
  transform: (r: { order: Record<string, unknown> }) => r.order,
})
const order = computed(() => data.value as Record<string, unknown> | null)
const orderLabel = computed(() => {
  const current = order.value
  if (!current) {
    return '-'
  }
  if (current.product_title && current.product_resource_label) {
    return `${current.product_title} / ${current.product_resource_label}`
  }
  return String(current.product_title || current.plan_title || '-')
})

function statusText (status: unknown) {
  return status === 'paid' ? '已支付' : '待支付'
}

function resourceLabel (resource: Record<string, unknown>) {
  const label = String(resource.label || '')
  if (label) {
    return label
  }
  const kind = String(resource.kind || '')
  if (kind === 'source') { return '源码' }
  if (kind === 'document') { return '文档资料' }
  if (kind === 'binary') { return '可执行程序' }
  return '资源'
}
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}
.sub {
  color: #666;
}
.card {
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 12px;
  padding: 1rem;
}
.lbl {
  display: inline-block;
  min-width: 5rem;
  color: #666;
}
.resource + .resource {
  margin-top: 1rem;
}
.resource-title {
  margin: 0 0 0.4rem;
  font-weight: 600;
}
pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  background: #fafafa;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 0.75rem;
}
</style>
