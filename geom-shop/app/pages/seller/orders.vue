<template>
  <div>
    <div class="head">
      <div>
        <h1>卖出订单</h1>
        <p class="sub">这里查看买家下单、支付、成交的完整过程。</p>
      </div>
      <NuxtLink to="/seller/ledger">查看收入概览</NuxtLink>
    </div>

    <p v-if="!rows.length && !pending">暂无订单</p>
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
          <td><NuxtLink :to="`/seller/orders/${o.id}`">查看详情</NuxtLink></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
const { data, pending } = await useFetch('/api/seller/orders', {
  server: false,
  transform: (r: { orders: unknown[] }) => r.orders,
})
const rows = computed(() => (data.value ?? []) as Array<Record<string, unknown>>)

function orderLabel (order: Record<string, unknown>) {
  if (order.product_title && order.product_resource_label) {
    return `${order.product_title} / ${order.product_resource_label}`
  }
  return String(order.product_title || '-')
}
</script>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}
.sub {
  color: #666;
}
.tbl {
  width: 100%;
  border-collapse: collapse;
}
.tbl th, .tbl td {
  border-bottom: 1px solid #eee;
  padding: 0.6rem 0.5rem;
  text-align: left;
}
</style>
