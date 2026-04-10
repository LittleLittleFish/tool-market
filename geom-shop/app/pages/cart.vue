<template>
  <div class="page-shell">
    <section class="page-hero head">
      <div>
        <span class="page-kicker">Unified Checkout</span>
        <h1>一次结算，多项到账。</h1>
        <p class="page-intro">把你挑中的多个工具或资源放进同一张支付单里，付款后统一进入订单与交付流程。</p>
      </div>
      <button v-if="items.length" type="button" class="clear-btn" @click="clear">清空购物车</button>
    </section>

    <p v-if="!items.length" class="empty">购物车还是空的，先去资源列表挑选工具吧。</p>

    <div v-else class="layout">
      <section class="items">
        <div class="select-row">
          <label class="check">
            <input type="checkbox" :checked="allSelected" @change="onToggleAll">
            <span>全选</span>
          </label>
          <span class="selected-tip">已选 {{ selectedCount }} 项</span>
        </div>
        <article v-for="item in items" :key="item.id" class="item-card">
          <label class="check item-check">
            <input type="checkbox" :checked="selectedIds.has(item.id)" @change="onToggleOne(item.id, $event)">
          </label>
          <img v-if="item.coverImageUrl" :src="item.coverImageUrl" :alt="item.title" class="thumb">
          <div v-else class="thumb placeholder">{{ item.isOfficial ? '官方工具' : '卖家工具' }}</div>
          <div class="item-main">
            <NuxtLink :to="`/products/${item.productId}`" class="title">{{ item.title }}</NuxtLink>
            <p class="subtitle">{{ item.subtitle }}</p>
            <p class="origin">{{ item.isOfficial ? '官方资源' : '卖家资源' }}</p>
          </div>
          <div class="item-side">
            <p class="price">¥{{ (item.price_cents / 100).toFixed(2) }}</p>
            <button type="button" class="remove-btn" @click="removeItem(item.id)">移除</button>
          </div>
        </article>
      </section>

      <aside class="summary">
        <h2>结算</h2>
        <p class="summary-count">已选 {{ selectedCount }} 项</p>
        <p class="summary-total">¥{{ (selectedTotalCents / 100).toFixed(2) }}</p>
        <button type="button" class="submit-btn" :disabled="busy || !selectedCount" @click="submitCart">
          {{ busy ? '正在创建统一支付单…' : '去统一结算' }}
        </button>
        <p class="hint">本次结算会统一生成一个支付单，付款一次即可让购物车里的所有条目一起购买成功。</p>
        <p v-if="msg" class="msg">{{ msg }}</p>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getFetchErrorMessage } from '../utils/fetch-error'

const router = useRouter()
const { items, load, removeItem, clear } = useCart()
const busy = ref(false)
const msg = ref('')
const selectedIds = ref<Set<string>>(new Set())

onMounted(() => {
  load()
  selectedIds.value = new Set(items.value.map(item => item.id))
})

watch(items, (next) => {
  const validIds = new Set(next.map(item => item.id))
  selectedIds.value = new Set([...selectedIds.value].filter(id => validIds.has(id)))
  if (!selectedIds.value.size && next.length) {
    selectedIds.value = new Set(next.map(item => item.id))
  }
}, { deep: true })

const selectedItems = computed(() => items.value.filter(item => selectedIds.value.has(item.id)))
const selectedCount = computed(() => selectedItems.value.length)
const selectedTotalCents = computed(() => selectedItems.value.reduce((sum, item) => sum + item.price_cents, 0))
const allSelected = computed(() => items.value.length > 0 && selectedCount.value === items.value.length)

function toggleAll (checked: boolean) {
  selectedIds.value = checked ? new Set(items.value.map(item => item.id)) : new Set()
}

function toggleOne (id: string, checked: boolean) {
  const next = new Set(selectedIds.value)
  if (checked) {
    next.add(id)
  }
  else {
    next.delete(id)
  }
  selectedIds.value = next
}

function onToggleAll (event: Event) {
  toggleAll((event.target as HTMLInputElement).checked)
}

function onToggleOne (id: string, event: Event) {
  toggleOne(id, (event.target as HTMLInputElement).checked)
}

async function submitCart () {
  if (!selectedItems.value.length) {
    return
  }

  busy.value = true
  msg.value = ''

  try {
    const result = await $fetch<{ batchId: number }>('/api/cart/checkout', {
      method: 'POST',
      body: {
        items: selectedItems.value.map(item => ({
          productId: item.productId,
          productResourceId: item.productResourceId || undefined,
        })),
      },
    })

    for (const item of selectedItems.value) {
      removeItem(item.id)
    }
    await router.push(`/checkout/batches/${result.batchId}`)
  }
  catch (error: unknown) {
    msg.value = getFetchErrorMessage(error, '生成订单失败，请先登录后再试')
  }
  finally {
    busy.value = false
  }
}
</script>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}
.sub,
.hint,
.empty {
  color: var(--muted);
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 18rem;
  gap: 1rem;
  align-items: start;
}
.items {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.select-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #555;
  font-size: 0.92rem;
}
.check {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}
.selected-tip {
  color: #666;
}
.item-card,
.summary {
  background: rgba(255, 252, 247, 0.82);
  border: 1px solid rgba(58, 48, 36, 0.12);
  border-radius: 22px;
  box-shadow: 0 18px 36px rgba(33, 27, 21, 0.08);
}
.item-card {
  display: grid;
  grid-template-columns: auto 6rem minmax(0, 1fr) auto;
  gap: 0.9rem;
  padding: 0.9rem;
  align-items: center;
}
.item-check {
  align-self: center;
}
.thumb {
  width: 6rem;
  height: 6rem;
  border-radius: 16px;
  object-fit: cover;
  background: rgba(49, 87, 76, 0.06);
}
.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  font-size: 0.85rem;
}
.title {
  font-weight: 600;
  color: var(--text);
  text-decoration: none;
}
.subtitle,
.origin,
.price {
  margin: 0.35rem 0 0;
}
.origin {
  color: var(--muted);
  font-size: 0.88rem;
}
.item-side {
  text-align: right;
}
.price,
.summary-total {
  color: var(--accent-strong);
  font-weight: 700;
}
.price {
  font-size: 1.3rem;
  font-family: "Iowan Old Style", Georgia, serif;
}
.summary {
  padding: 1.15rem;
  position: sticky;
  top: 1rem;
}
.summary-count {
  color: var(--muted);
  margin: 0.4rem 0;
}
.summary-total {
  font-size: 2.5rem;
  margin: 0.25rem 0 1rem;
  font-family: "Iowan Old Style", Georgia, serif;
  line-height: 0.95;
}
.submit-btn,
.clear-btn,
.remove-btn {
  cursor: pointer;
}
.submit-btn {
  width: 100%;
  border: none;
  border-radius: 999px;
  background: var(--surface-ink);
  color: #f8f4ed;
  padding: 0.8rem 1rem;
  font-weight: 600;
}
.clear-btn,
.remove-btn {
  border: 1px solid rgba(58, 48, 36, 0.12);
  background: rgba(255, 255, 255, 0.72);
  border-radius: 999px;
  padding: 0.55rem 0.8rem;
}
.msg {
  color: var(--danger);
}
@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .head {
    flex-direction: column;
  }
  .item-card {
    grid-template-columns: auto 5rem minmax(0, 1fr);
  }
  .item-side {
    grid-column: 1 / -1;
    text-align: left;
  }
}
</style>
