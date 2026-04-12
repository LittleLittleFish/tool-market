<template>
  <div class="page-shell">
    <section class="page-hero">
      <span class="page-kicker">Checkout</span>
      <h1>把最后一步做得轻一点，但依然清楚可靠。</h1>
      <p class="page-intro">确认内容、金额与支付状态后完成付款。支付成功后，权益会立即进入你的账户。</p>
    </section>

    <p v-if="!order">加载中…</p>
    <template v-else>
      <div class="checkout-grid">
        <section class="glass-card summary-card">
          <div class="summary-head">
            <div>
              <p class="label">订单号</p>
              <h2>#{{ order.id }}</h2>
            </div>
            <span class="status-pill" :class="order.status">{{ order.status }}</span>
          </div>
          <div class="amount-block">
            <span>支付金额</span>
            <strong>¥{{ (order.amount_cents / 100).toFixed(2) }}</strong>
          </div>
          <div class="detail-line">
            <span>内容</span>
            <strong v-if="order.product_title">{{ order.product_title }}<span v-if="order.product_resource_label"> / {{ order.product_resource_label }}</span></strong>
            <strong v-else-if="order.plan_title">{{ order.plan_title }}</strong>
          </div>
          <div class="detail-line">
            <span>状态</span>
            <strong>{{ order.status }}</strong>
          </div>
        </section>

        <section class="glass-card action-card">
          <p class="label">支付动作</p>
          <div v-if="order.payment_batch_id && order.payment_batch_status === 'pending'" class="box alt-box">
            <p>该订单属于统一支付单，请前往统一收银台完成付款。</p>
            <NuxtLink :to="`/checkout/batches/${order.payment_batch_id}`" class="ghost-link">前往统一收银台</NuxtLink>
          </div>
          <div v-else-if="order.status === 'pending'" class="box">
            <p>确认后跳转到支付宝收银台完成付款。</p>
            <button type="button" :disabled="busy" class="primary" @click="payNow">使用支付宝支付 {{ (order.amount_cents / 100).toFixed(2) }} 元</button>
            <p v-if="hint" class="hint">{{ hint }}</p>
          </div>
          <div v-else class="box success">
            <p>订单已支付完成，现在可以前往查看权益与资源交付。</p>
            <NuxtLink to="/account/entitlements" class="ghost-link">前往我的权益</NuxtLink>
          </div>
        </section>
      </div>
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

watch(() => route.query.payment, (payment) => {
  if (payment === 'success') {
    hint.value = '支付宝支付已完成。'
    void load()
  }
  else if (payment === 'failed') {
    hint.value = '支付宝回跳已到达，但支付未确认成功。'
  }
}, { immediate: true })

async function payNow () {
  busy.value = true
  hint.value = ''
  try {
    const result = await $fetch<{ payment: { redirectUrl?: string, mwebUrl?: string } }>('/api/payments/create', {
      method: 'POST',
      body: { orderId: Number(orderId.value), channel: 'alipay' },
    })

    const redirectUrl = result.payment.redirectUrl || result.payment.mwebUrl
    if (!redirectUrl) {
      throw new Error('未获取到支付宝跳转地址')
    }

    await navigateTo(redirectUrl, { external: true })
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
.checkout-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(20rem, 24rem);
  gap: 1.15rem;
}
.summary-card,
.action-card {
  padding: 1.25rem;
}
.summary-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}
.label {
  margin: 0;
  color: var(--muted);
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
h2 {
  margin: 0.5rem 0 0;
}
.status-pill {
  display: inline-flex;
  align-items: center;
  min-height: 2.1rem;
  padding: 0 0.8rem;
  border-radius: 999px;
  background: rgba(109, 86, 201, 0.08);
  color: var(--accent-strong);
  font-size: 0.84rem;
  font-weight: 800;
}
.status-pill.paid {
  background: rgba(63, 191, 127, 0.14);
  color: #237b56;
}
.amount-block {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 22px;
  background: linear-gradient(135deg, rgba(111, 92, 242, 0.1), rgba(79, 140, 255, 0.12));
}
.amount-block span,
.amount-block strong {
  display: block;
}
.amount-block span {
  color: var(--muted);
  font-size: 0.86rem;
}
.amount-block strong {
  margin-top: 0.3rem;
  font-family: "Iowan Old Style", Georgia, serif;
  font-size: 2rem;
}
.detail-line {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 0;
  border-bottom: 1px solid rgba(109, 86, 201, 0.08);
}
.detail-line span {
  color: var(--muted);
}
.box {
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(109, 86, 201, 0.12);
  border-radius: 20px;
}
.alt-box {
  background: rgba(109, 86, 201, 0.06);
}
button {
  margin-top: 0.75rem;
  padding: 0.9rem 1rem;
}
.primary {
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(135deg, #6f5cf2, #4f8cff);
  color: #fff;
  border: none;
  cursor: pointer;
  font-weight: 800;
  box-shadow: 0 16px 28px rgba(90, 104, 240, 0.24);
}
.hint {
  font-size: 0.9rem;
  color: var(--muted);
}
.success {
  background: rgba(223, 247, 239, 0.72);
}
.ghost-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.8rem;
  margin-top: 0.75rem;
  padding: 0 1rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(109, 86, 201, 0.12);
  color: var(--accent-strong);
  text-decoration: none;
  font-weight: 700;
}
@media (max-width: 900px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }
}
</style>
