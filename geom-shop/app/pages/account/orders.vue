<template>
  <div>
    <h1>我的订单</h1>
    <div class="tabs">
      <button type="button" :class="{ active: filter === 'all' }" @click="filter = 'all'">全部</button>
      <button type="button" :class="{ active: filter === 'pending' }" @click="filter = 'pending'">待付款</button>
      <button type="button" :class="{ active: filter === 'paid' }" @click="filter = 'paid'">已支付</button>
    </div>

    <p v-if="!filteredRows.length && !pending" class="empty">当前分类下暂无订单。</p>

    <div v-else class="cards">
      <article v-for="o in filteredRows" :key="o.id" class="card">
        <div class="card-top">
          <div>
            <p class="shop">{{ shopLabel(o) }}</p>
            <p class="time">{{ formatTime(o.created_at) }}</p>
          </div>
          <p class="status" :class="String(o.status)">{{ statusText(o.status) }}</p>
        </div>

        <NuxtLink v-if="productLink(o)" :to="productLink(o)!" class="main main-link">
          <div class="thumb-wrap">
            <img v-if="String(o.cover_image_url || '')" :src="String(o.cover_image_url)" :alt="orderLabel(o)" class="thumb">
            <div v-else class="thumb placeholder">{{ String(o.is_official) === 'true' || o.is_official ? '官' : '卖' }}</div>
          </div>
          <div class="body">
            <p class="title">{{ orderLabel(o) }}</p>
            <p class="meta">订单号 #{{ o.id }}{{ orderBatchText(o) }}</p>
            <p v-if="String(o.status) === 'paid'" class="meta">
              已购 {{ paidResourceCount(o) }} 项资源
            </p>
          </div>
          <div class="amount">
            <p class="price">¥{{ (Number(o.amount_cents) / 100).toFixed(2) }}</p>
            <p class="count">实付款</p>
          </div>
        </NuxtLink>
        <div v-else class="main">
          <div class="thumb-wrap">
            <img v-if="String(o.cover_image_url || '')" :src="String(o.cover_image_url)" :alt="orderLabel(o)" class="thumb">
            <div v-else class="thumb placeholder">{{ String(o.is_official) === 'true' || o.is_official ? '官' : '卖' }}</div>
          </div>
          <div class="body">
            <p class="title">{{ orderLabel(o) }}</p>
            <p class="meta">订单号 #{{ o.id }}{{ orderBatchText(o) }}</p>
            <p v-if="String(o.status) === 'paid'" class="meta">
              已购 {{ paidResourceCount(o) }} 项资源
            </p>
          </div>
          <div class="amount">
            <p class="price">¥{{ (Number(o.amount_cents) / 100).toFixed(2) }}</p>
            <p class="count">实付款</p>
          </div>
        </div>

        <div v-if="String(o.status) === 'paid' && isExpanded(Number(o.id))" class="resource-panel">
          <p class="resource-heading">已购资源链接</p>
          <div
            v-for="(resource, index) in paidResources(o)"
            :key="`${o.id}-${index}`"
            class="resource-item"
          >
            <p class="resource-label">{{ resourceLabel(resource) }}</p>
            <pre>{{ String(resource.access || '') }}</pre>
          </div>
        </div>

        <div class="actions">
          <NuxtLink
            v-if="String(o.status) === 'pending' && o.payment_batch_id && o.payment_batch_status === 'pending'"
            class="primary"
            :to="`/checkout/batches/${o.payment_batch_id}`"
          >
            去支付
          </NuxtLink>
          <NuxtLink
            v-else-if="String(o.status) === 'pending'"
            class="primary"
            :to="`/checkout/${o.id}`"
          >
            去支付
          </NuxtLink>
          <button v-else type="button" class="primary btn-like" @click="toggleResources(Number(o.id))">
            {{ isExpanded(Number(o.id)) ? '隐藏资源' : '查看资源' }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
const filter = ref<'all' | 'pending' | 'paid'>('all')
const expandedIds = ref<number[]>([])
const { data, pending } = await useFetch('/api/orders', {
  server: false,
  transform: (r: { orders: unknown[] }) => r.orders,
})
const rows = computed(() => (data.value ?? []) as Array<Record<string, unknown>>)
const filteredRows = computed(() => {
  if (filter.value === 'pending') {
    return rows.value.filter(item => String(item.status) === 'pending')
  }
  if (filter.value === 'paid') {
    return rows.value.filter(item => String(item.status) === 'paid')
  }
  return rows.value
})

function orderLabel (order: Record<string, unknown>) {
  if (order.product_title && order.product_resource_label) {
    return `${order.product_title} / ${order.product_resource_label}`
  }
  return String(order.product_title || order.plan_title || '-')
}

function shopLabel (order: Record<string, unknown>) {
  return order.is_official ? '官方店' : '卖家店'
}

function statusText (status: unknown) {
  return String(status) === 'paid' ? '交易成功' : '等待付款'
}

function paidResourceCount (order: Record<string, unknown>) {
  const resources = order.paid_resources
  return Array.isArray(resources) ? resources.length : 0
}

function paidResources (order: Record<string, unknown>) {
  return Array.isArray(order.paid_resources) ? order.paid_resources as Array<Record<string, unknown>> : []
}

function orderBatchText (order: Record<string, unknown>) {
  return order.payment_batch_id ? ` · 支付单 #${order.payment_batch_id}` : ''
}

function productLink (order: Record<string, unknown>) {
  if (!order.product_id) {
    return ''
  }
  return `/products/${order.product_id}`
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

function formatTime (value: unknown) {
  if (!value) {
    return '-'
  }
  return String(value).replace('T', ' ').slice(0, 16)
}

function isExpanded (id: number) {
  return expandedIds.value.includes(id)
}

function toggleResources (id: number) {
  expandedIds.value = isExpanded(id)
    ? expandedIds.value.filter(item => item !== id)
    : [...expandedIds.value, id]
}
</script>

<style scoped>
.tabs {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin: 1rem 0;
}
.tabs button {
  border: 1px solid #e6e6e6;
  background: #fff;
  border-radius: 999px;
  padding: 0.45rem 0.9rem;
  cursor: pointer;
}
.tabs button.active {
  border-color: #ffccb8;
  background: #fff3ef;
  color: #d93025;
}
.empty {
  color: #666;
}
.cards {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.card {
  background: #fff;
  border: 1px solid #ececec;
  border-radius: 14px;
  padding: 1rem;
}
.card-top,
.main,
.actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}
.card-top {
  align-items: flex-start;
  margin-bottom: 0.9rem;
}
.main {
  align-items: center;
}
.main-link {
  color: inherit;
  text-decoration: none;
}
.actions {
  justify-content: flex-end;
  margin-top: 1rem;
  padding-top: 0.9rem;
  border-top: 1px solid #f3f3f3;
}
.shop,
.time,
.title,
.meta,
.price,
.count,
.status {
  margin: 0;
}
.shop {
  font-weight: 600;
  color: #111;
}
.time,
.meta,
.count {
  color: #666;
  font-size: 0.88rem;
}
.time {
  margin-top: 0.2rem;
}
.title {
  font-size: 1rem;
  line-height: 1.5;
  font-weight: 600;
}
.body {
  flex: 1;
  min-width: 0;
}
.meta {
  margin-top: 0.35rem;
}
.thumb-wrap {
  width: 4.8rem;
  flex: 0 0 4.8rem;
}
.thumb {
  width: 4.8rem;
  height: 4.8rem;
  border-radius: 12px;
  object-fit: cover;
  display: block;
  background: #f5f5f5;
}
.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #555;
  font-weight: 700;
  background: linear-gradient(135deg, #fff1eb, #ffd8cb);
}
.amount {
  text-align: right;
  white-space: nowrap;
}
.resource-panel {
  margin-top: 1rem;
  padding: 0.9rem;
  border-radius: 12px;
  background: #fafafa;
}
.resource-heading,
.resource-label {
  margin: 0;
}
.resource-heading {
  margin-bottom: 0.6rem;
  font-weight: 600;
}
.resource-item + .resource-item {
  margin-top: 0.75rem;
}
.resource-label {
  margin-bottom: 0.35rem;
  color: #333;
}
.resource-panel pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 0.75rem;
}
.price {
  font-size: 1.35rem;
  font-weight: 700;
  color: #111;
}
.status {
  font-weight: 600;
  color: #d93025;
}
.status.paid {
  color: #e67e22;
}
.ghost,
.primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 5.5rem;
  padding: 0.55rem 0.9rem;
  border-radius: 999px;
  text-decoration: none;
  font-size: 0.9rem;
}
.ghost {
  color: #555;
  border: 1px solid #ddd;
  background: #fff;
}
.primary {
  color: #fff;
  background: linear-gradient(90deg, #ff7a45, #ff4d2d);
}
.btn-like {
  border: none;
  cursor: pointer;
  font: inherit;
}
@media (max-width: 720px) {
  .main {
    align-items: flex-start;
  }
  .thumb-wrap {
    width: 4.2rem;
    flex-basis: 4.2rem;
  }
  .thumb {
    width: 4.2rem;
    height: 4.2rem;
  }
  .actions {
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  .ghost,
  .primary {
    min-width: 0;
  }
}
</style>
