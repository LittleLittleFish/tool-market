<template>
  <div class="page-shell">
    <section class="page-hero">
      <span class="page-kicker">Unified Checkout</span>
      <h1>把这次购买合并成一张轻量但清晰的支付单。</h1>
      <p class="page-intro">你可以在这里一次性确认本次购买的全部内容。支付成功后，所有条目会一起到账。</p>
    </section>

    <p v-if="!batch">加载中…</p>
    <template v-else>
      <div class="checkout-grid">
        <section class="glass-card summary-card">
          <div class="summary-head">
            <div>
              <p class="label">支付单号</p>
              <h2>#{{ batch.id }}</h2>
            </div>
            <span class="status-pill" :class="batch.status">{{ batch.status }}</span>
          </div>

          <div class="amount-block">
            <span>总金额</span>
            <strong>¥{{ (batch.amount_cents / 100).toFixed(2) }}</strong>
            <small>共 {{ batch.items.length }} 项</small>
          </div>

          <div class="box line-items">
            <h3>本次购买内容</h3>
            <ul class="list">
              <li v-for="item in batch.items" :key="item.id">
                <div>
                  <span>{{ item.product_title }}</span>
                  <small v-if="item.product_resource_label">{{ item.product_resource_label }}</small>
                </div>
                <strong>¥{{ (item.amount_cents / 100).toFixed(2) }}</strong>
              </li>
            </ul>
          </div>
        </section>

        <section class="glass-card action-card">
          <p class="label">支付动作</p>
          <div v-if="batch.status === 'pending'" class="box">
            <p>确认后跳转到支付宝收银台。付款成功后，该支付单下全部项目都会一并到账。</p>
            <button type="button" :disabled="busy" class="primary large" @click="payNow">使用支付宝支付 {{ (batch.amount_cents / 100).toFixed(2) }} 元</button>
            <p v-if="hint" class="hint">{{ hint }}</p>
          </div>

          <div v-else class="box success">
            <p>本次统一支付已完成，购物车中的所有条目都已购买成功。</p>
            <NuxtLink to="/account/orders" class="ghost-link">去看订单与资源链接</NuxtLink>
          </div>
        </section>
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
      body: { batchId: Number(batchId.value), channel: 'alipay' },
    })

    const redirectUrl = result.payment.redirectUrl || result.payment.mwebUrl
    if (!redirectUrl) {
      throw new Error('未获取到支付宝跳转地址')
    }

    await navigateTo(redirectUrl, { external: true })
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
.amount-block strong,
.amount-block small {
  display: block;
}
.amount-block span,
.amount-block small {
  color: var(--muted);
}
.amount-block strong {
  margin-top: 0.3rem;
  font-family: "Iowan Old Style", Georgia, serif;
  font-size: 2rem;
}
.box {
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(109, 86, 201, 0.12);
  border-radius: 20px;
}
.success {
  background: rgba(223, 247, 239, 0.72);
}
.line-items h3 {
  margin: 0 0 0.8rem;
}
.list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.list li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid rgba(109, 86, 201, 0.08);
}
.list li:last-child {
  border-bottom: none;
}
.list li div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.list li small {
  color: var(--muted);
}
button {
  margin-top: 0.75rem;
  padding: 0.9rem 1rem;
}
.primary {
  background: linear-gradient(135deg, #6f5cf2, #4f8cff);
  color: #fff;
  border: none;
  cursor: pointer;
  font-weight: 800;
  box-shadow: 0 16px 28px rgba(90, 104, 240, 0.24);
}
.large {
  width: 100%;
  min-height: 3.2rem;
  font-size: 1rem;
  border-radius: 999px;
}
.hint {
  font-size: 0.9rem;
  color: var(--muted);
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
