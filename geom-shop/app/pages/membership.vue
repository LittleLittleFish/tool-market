<template>
  <div>
    <h1>官方会员</h1>
    <p v-if="pending">加载中…</p>
    <ul v-else class="plans">
      <li v-for="p in plans" :key="p.id">
        <h2>{{ p.title }}</h2>
        <p>{{ (p.price_cents / 100).toFixed(2) }} 元 / {{ p.duration_days }} 天</p>
        <p class="sub">包含商品 ID：{{ p.productIds.join(', ') }}</p>
        <button type="button" @click="sub(p.id)">订阅（创建订单）</button>
      </li>
    </ul>
    <p v-if="err" class="err">{{ err }}</p>
  </div>
</template>

<script setup lang="ts">
const { data, pending } = await useFetch('/api/membership/plans', {
  transform: (r: { plans: unknown[] }) => r.plans,
})
const plans = computed(() => (data.value ?? []) as Array<{
  id: number
  title: string
  price_cents: number
  duration_days: number
  productIds: number[]
}>)

const err = ref('')

async function sub (planId: number) {
  err.value = ''
  try {
    const r = await $fetch<{ orderId: number }>('/api/membership/subscribe', {
      method: 'POST',
      body: { planId },
    })
    await navigateTo(`/checkout/${r.orderId}`)
  }
 catch (e: unknown) {
    err.value = e instanceof Error ? e.message : '需登录'
  }
}
</script>

<style scoped>
.plans {
  list-style: none;
  padding: 0;
}
.plans li {
  border: 1px solid #e5e5e5;
  padding: 1rem;
  margin-bottom: 1rem;
  border-radius: 8px;
  background: #fff;
}
.sub {
  font-size: 0.85rem;
  color: #666;
}
.err {
  color: #b00020;
}
</style>
