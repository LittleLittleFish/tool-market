<template>
  <div>
    <h1>平台订单</h1>
    <p class="sub">管理员可查看全站订单、买家信息和支付状态。</p>
    <p v-if="err">{{ err }}</p>
    <table v-else class="tbl">
      <thead>
        <tr>
          <th>订单</th>
          <th>买家</th>
          <th>商品</th>
          <th>金额</th>
          <th>状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="o in rows" :key="o.id">
          <td>#{{ o.id }}</td>
          <td>{{ o.buyer_email }}</td>
          <td>{{ orderLabel(o) }}</td>
          <td>¥{{ (Number(o.amount_cents) / 100).toFixed(2) }}</td>
          <td>{{ o.status === 'paid' ? '已支付' : '待支付' }}</td>
          <td><NuxtLink :to="`/admin/orders/${o.id}`">查看详情</NuxtLink></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
const err = ref('')
const rows = ref<Array<Record<string, unknown>>>([])

onMounted(async () => {
  try {
    const r = await $fetch<{ orders: unknown[] }>('/api/admin/orders')
    rows.value = (r.orders ?? []) as Array<Record<string, unknown>>
  }
 catch (e: unknown) {
    err.value = e instanceof Error ? e.message : '需要管理员'
  }
})

function orderLabel (order: Record<string, unknown>) {
  if (order.product_title && order.product_resource_label) {
    return `${order.product_title} / ${order.product_resource_label}`
  }
  return String(order.product_title || order.plan_title || '-')
}
</script>

<style scoped>
.sub {
  color: #666;
}
.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
  margin-top: 1rem;
}
.tbl th, .tbl td {
  border-bottom: 1px solid #eee;
  padding: 0.6rem 0.5rem;
  text-align: left;
}
</style>
