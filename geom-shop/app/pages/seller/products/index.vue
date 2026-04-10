<template>
  <div>
    <div class="head">
      <div>
        <h1>我的工具</h1>
        <p class="sub">这里是工具列表。</p>
      </div>
      <NuxtLink class="add-link" to="/seller/products/new">添加工具</NuxtLink>
    </div>
    <div v-if="created" class="notice">
      <p>工具已保存。</p>
      <p class="notice-links">
        <NuxtLink v-if="createdId" :to="`/seller/products/${createdId}/edit`">编辑刚创建的工具</NuxtLink>
        <NuxtLink to="/seller/products/new">继续发布工具</NuxtLink>
      </p>
    </div>
    <p v-if="err">{{ err }}</p>
    <ul v-else class="list">
      <li v-for="p in products" :key="p.id">
        <NuxtLink :to="`/seller/products/${p.id}/edit`">{{ p.title }}</NuxtLink>
        · {{ (p.price_cents / 100).toFixed(2) }} 元
        · {{ statusText(p) }}
        <span v-if="p.review_note" class="note">（{{ p.review_note }}）</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { getFetchErrorMessage } from '../../../utils/fetch-error'

const route = useRoute()
const err = ref('')
const products = ref<Array<{ id: number, title: string, price_cents: number, published: boolean, review_status?: string, review_note?: string }>>([])
const created = computed(() => route.query.created === '1')
const createdId = computed(() => String(route.query.createdId || ''))

onMounted(async () => {
  try {
    const r = await $fetch<{ products: typeof products.value }>('/api/seller/products')
    products.value = r.products
  }
 catch (e: unknown) {
    err.value = getFetchErrorMessage(e, '需要已审核卖家身份')
  }
})

function statusText (product: { published: boolean, review_status?: string }) {
  if (product.review_status === 'pending') {
    return '待审核'
  }
  if (product.review_status === 'rejected') {
    return '已驳回'
  }
  return product.published ? '已上架' : '未上架'
}
</script>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
}
.sub {
  margin: 0.35rem 0 0;
  color: #666;
}
.add-link {
  white-space: nowrap;
}
.list {
  list-style: none;
  padding: 0;
}
.list li {
  padding: 0.4rem 0;
}
.notice {
  margin: 0.75rem 0 1rem;
  padding: 0.85rem 1rem;
  border: 1px solid #cfe7cf;
  background: #f5fff5;
  border-radius: 10px;
}
.notice-links {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.note {
  color: #666;
}
</style>
