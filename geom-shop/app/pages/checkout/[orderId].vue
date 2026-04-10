<template>
  <div>
    <h1>收银台</h1>
    <p v-if="!order">加载中…</p>
    <template v-else>
      <p>订单 #{{ order.id }} · {{ (order.amount_cents / 100).toFixed(2) }} 元</p>
      <p v-if="order.product_title">内容：{{ order.product_title }}<span v-if="order.product_resource_label"> / {{ order.product_resource_label }}</span></p>
      <p v-else-if="order.plan_title">内容：{{ order.plan_title }}</p>
      <p>状态：<strong>{{ order.status }}</strong></p>
      <div v-if="order.payment_batch_id && order.payment_batch_status === 'pending'" class="box">
        <p>该订单属于统一支付单，请前往统一收银台完成付款。</p>
        <NuxtLink :to="`/checkout/batches/${order.payment_batch_id}`">前往统一收银台</NuxtLink>
      </div>
      <div v-else-if="order.status === 'pending'" class="box">
        <p>确认后直接完成模拟支付。</p>
        <button type="button" :disabled="busy" class="primary" @click="payNow">立即支付 {{ (order.amount_cents / 100).toFixed(2) }} 元</button>
        <p v-if="hint" class="hint">{{ hint }}</p>
      </div>
      <NuxtLink v-else to="/account/entitlements">前往我的权益</NuxtLink>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const orderId = computed(() => route.params.orderId as string)

const order = ref<null | {
  id: number
  amount_cents: number
  status: string
  product_title?: string
  product_resource_label?: string | null
  payment_batch_id?: number | null
  payment_batch_status?: string | null
  plan_title?: string
}>(null)

const busy = ref(false)
const hint = ref('')

async function load () {
  const r = await $fetch<{ order: {
    id: number
    amount_cents: number
    status: string
    product_title?: string
    product_resource_label?: string | null
    payment_batch_id?: number | null
    payment_batch_status?: string | null
    plan_title?: string
  } }>(`/api/orders/${orderId.value}`)
  order.value = r.order
}

onMounted(load)

async function payNow () {
  busy.value = true
  hint.value = ''
  try {
    await $fetch('/api/payments/create', {
      method: 'POST',
      body: { orderId: Number(orderId.value), channel: 'mock' },
    })
    await $fetch('/api/payments/mock/complete', {
      method: 'POST',
      body: { orderId: Number(orderId.value) },
    })
    await load()
    hint.value = '支付成功。'
  }
 catch (e: unknown) {
    hint.value = e instanceof Error ? e.message : '失败'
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
  border-radius: 8px;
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
.hint {
  font-size: 0.9rem;
  color: #444;
}
</style>
