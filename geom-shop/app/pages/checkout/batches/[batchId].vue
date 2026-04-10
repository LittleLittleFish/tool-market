<template>
  <div>
    <h1>统一收银台</h1>
    <p v-if="!batch">加载中…</p>
    <template v-else>
      <p>支付单 #{{ batch.id }} · 共 {{ batch.items.length }} 项 · {{ (batch.amount_cents / 100).toFixed(2) }} 元</p>
      <p>状态：<strong>{{ batch.status }}</strong></p>

      <div class="box">
        <h2>本次购买内容</h2>
        <ul class="list">
          <li v-for="item in batch.items" :key="item.id">
            {{ item.product_title }}<span v-if="item.product_resource_label"> / {{ item.product_resource_label }}</span>
            <strong>¥{{ (item.amount_cents / 100).toFixed(2) }}</strong>
          </li>
        </ul>
      </div>

      <div v-if="batch.status === 'pending'" class="box">
        <p>确认后直接完成模拟支付。付款成功后，该支付单下全部项目都会一并到账。</p>
        <button type="button" :disabled="busy" class="primary large" @click="payNow">立即支付 {{ (batch.amount_cents / 100).toFixed(2) }} 元</button>
        <p v-if="hint" class="hint">{{ hint }}</p>
      </div>

      <div v-else class="box success">
        <p>本次统一支付已完成，购物车中的所有条目都已购买成功。</p>
        <NuxtLink to="/account/orders">去看订单与资源链接</NuxtLink>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const batchId = computed(() => route.params.batchId as string)

const batch = ref<null | {
  id: number
  amount_cents: number
  status: string
  items: Array<{
    id: number
    amount_cents: number
    product_title: string
    product_resource_label?: string | null
  }>
}>(null)

const busy = ref(false)
const hint = ref('')

async function load () {
  const result = await $fetch<{ batch: {
    id: number
    amount_cents: number
    status: string
    items: Array<{
      id: number
      amount_cents: number
      product_title: string
      product_resource_label?: string | null
    }>
  } }>(`/api/payment-batches/${batchId.value}`)
  batch.value = result.batch
}

onMounted(load)

async function payNow () {
  busy.value = true
  hint.value = ''
  try {
    await $fetch('/api/payments/create', {
      method: 'POST',
      body: { batchId: Number(batchId.value), channel: 'mock' },
    })
    await $fetch('/api/payments/mock/complete', {
      method: 'POST',
      body: { batchId: Number(batchId.value) },
    })
    await load()
    hint.value = '支付成功，已为你解锁本次购买内容。'
  }
  catch (error: unknown) {
    hint.value = error instanceof Error ? error.message : '失败'
  }
  finally {
    busy.value = false
  }
}
</script>

<style scoped>
.box {
  margin-top: 1rem;
  padding: 1rem;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 12px;
}
.success {
  background: #f4fbf4;
}
.list {
  margin: 0;
  padding-left: 1.2rem;
}
.list li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.35rem 0;
}
button {
  margin-right: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.5rem 0.75rem;
}
.primary {
  background: #0b57d0;
  color: #fff;
  border: none;
  cursor: pointer;
}
.large {
  width: 100%;
  min-height: 3rem;
  font-size: 1rem;
  border-radius: 10px;
}
.hint {
  font-size: 0.9rem;
  color: #444;
}
</style>
