<template>
  <div>
    <h1>卖家收入概览</h1>
    <p v-if="err">{{ err }}</p>
    <template v-else-if="data">
      <p>累计卖家分成（分）：<strong>{{ data.totalSellerCents }}</strong></p>
      <h2>近期成交</h2>
      <table class="tbl">
        <thead>
          <tr>
            <th>订单</th>
            <th>成交额</th>
            <th>卖家分成</th>
            <th>平台抽成</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in data.recentOrders" :key="o.id as number">
            <td>{{ o.id }}</td>
            <td>{{ (o.amount_cents as number) / 100 }}</td>
            <td>{{ (o.seller_amount_cents as number) / 100 }}</td>
            <td>{{ (o.platform_amount_cents as number) / 100 }}</td>
          </tr>
        </tbody>
      </table>
    </template>
  </div>
</template>

<script setup lang="ts">
const err = ref('')
const data = ref<null | { totalSellerCents: number, recentOrders: unknown[] }>(null)

onMounted(async () => {
  try {
    data.value = await $fetch('/api/seller/ledger')
  }
 catch (e: unknown) {
    err.value = e instanceof Error ? e.message : '需登录或卖家身份'
  }
})
</script>

<style scoped>
.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}
.tbl th, .tbl td {
  border-bottom: 1px solid #eee;
  padding: 0.4rem;
  text-align: left;
}
</style>
