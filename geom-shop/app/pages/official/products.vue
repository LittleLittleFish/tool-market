<template>
  <div>
    <div class="head">
      <div>
        <h1>官方资源列表</h1>
        <p class="sub">仅展示平台官方发布的工具。购买后可在权益页查看对应资源链接。</p>
      </div>
      <NuxtLink class="add-link" to="/seller/products/new">添加工具</NuxtLink>
    </div>
    <div v-if="created" class="notice">
      <p>官方工具已保存。</p>
      <p class="notice-links">
        <NuxtLink v-if="createdId" :to="`/seller/products/${createdId}/edit`">编辑刚创建的工具</NuxtLink>
        <NuxtLink to="/seller/products/new">继续发布工具</NuxtLink>
      </p>
    </div>
    <ul class="list">
      <li v-for="p in officialProducts" :key="p.id">
        <NuxtLink :to="`/products/${p.id}`">{{ p.title }}</NuxtLink>
        <span class="meta">{{ (p.price_cents / 100).toFixed(2) }} 元 · {{ p.product_type }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { data } = await useFetch('/api/products', {
  transform: (r: { products: unknown[] }) => r.products,
})
const created = computed(() => route.query.created === '1')
const createdId = computed(() => String(route.query.createdId || ''))

const officialProducts = computed(() => {
  const items = (data.value ?? []) as Array<{
    id: number
    title: string
    price_cents: number
    product_type: string
    is_official: boolean
  }>
  return items.filter(item => item.is_official)
})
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
  color: #555;
  margin: 0.35rem 0 0;
}
.add-link {
  white-space: nowrap;
}
.list {
  list-style: none;
  padding: 0;
}
.list li {
  padding: 0.75rem 0;
  border-bottom: 1px solid #eee;
}
.meta {
  display: block;
  color: #666;
  font-size: 0.85rem;
  margin-top: 0.25rem;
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
</style>
