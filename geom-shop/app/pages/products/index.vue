<template>
  <div class="page-shell">
    <section class="page-hero">
      <span class="page-kicker">Discover Creator Assets</span>
      <h1>资源不是堆在一起，而是被认真陈列。</h1>
      <p class="page-intro">筛选官方与卖家内容，先看封面、摘要、价格与资源类型，再决定是否进入详情页完成购买。</p>
    </section>

    <div class="filters glass-card">
      <button type="button" :class="{ active: filter === 'all' }" @click="filter = 'all'">全部</button>
      <button type="button" :class="{ active: filter === 'official' }" @click="filter = 'official'">官方</button>
      <button type="button" :class="{ active: filter === 'seller' }" @click="filter = 'seller'">卖家</button>
      <span class="filter-count">{{ products.length }} 个结果</span>
    </div>

    <p v-if="pending">加载中…</p>
    <p v-else-if="!products.length" class="empty">当前筛选下暂无资源。</p>
    <div v-else class="grid">
      <NuxtLink v-for="p in products" :key="p.id" :to="`/products/${p.id}`" class="card">
        <div class="thumb-wrap">
          <img v-if="p.cover_image_url" :src="p.cover_image_url" :alt="p.title" class="thumb">
          <div v-else class="thumb placeholder">
            <span>{{ p.is_official ? '官方工具' : '卖家工具' }}</span>
          </div>
        </div>
        <div class="card-body">
          <div class="card-head">
            <p class="title">{{ p.title }}</p>
            <span class="meta meta-badge">{{ p.is_official ? '官方策展' : '卖家发布' }}</span>
          </div>
          <p class="desc">{{ excerpt(p.description) }}</p>
          <div class="meta-row">
            <span class="price">¥{{ (p.price_cents / 100).toFixed(2) }}</span>
            <span class="meta">{{ typeText(p.product_type) }}</span>
          </div>
          <p class="meta action-hint">查看详情、资源项与购买方式</p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const filter = ref<'all' | 'official' | 'seller'>('all')

const { data, pending } = await useFetch('/api/products', {
  transform: (r: { products: unknown[] }) => r.products,
})
const products = computed(() => {
  const items = (data.value ?? []) as Array<{
    id: number
    title: string
    description: string
    price_cents: number
    product_type: string
    is_official: boolean
    cover_image_url: string
  }>

  if (filter.value === 'official') {
    return items.filter(item => item.is_official)
  }
  if (filter.value === 'seller') {
    return items.filter(item => !item.is_official)
  }
  return items
})

function excerpt (text: string) {
  return text
    .replace(/!\[[^\]]*]\(([^)]+)\)/g, ' ')
    .replace(/[#>*`_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48) || '点击查看工具详情与资源内容。'
}

function typeText (type: string) {
  if (type === 'tutorial') {
    return '教程'
  }
  if (type === 'bundle') {
    return '合集'
  }
  return '工具'
}
</script>

<style scoped>
.filters {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.8rem;
}
.filters button {
  padding: 0.55rem 0.95rem;
  border: 1px solid rgba(58, 48, 36, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.74);
  cursor: pointer;
  color: var(--muted);
}
.filters button.active {
  background: var(--surface-ink);
  border-color: var(--surface-ink);
  color: #f7f3ed;
}
.filter-count {
  margin-left: auto;
  color: var(--muted);
  font-size: 0.9rem;
}
.empty {
  color: var(--muted);
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16.4rem, 1fr));
  gap: 1.15rem;
}
.card {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  color: inherit;
  border: 1px solid rgba(58, 48, 36, 0.12);
  border-radius: 24px;
  overflow: hidden;
  background: rgba(255, 252, 247, 0.85);
  box-shadow: 0 16px 36px rgba(33, 27, 21, 0.07);
  min-height: 100%;
  transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
}
.card:hover {
  transform: translateY(-4px);
  border-color: rgba(49, 87, 76, 0.2);
  box-shadow: 0 24px 52px rgba(33, 27, 21, 0.12);
}
.thumb-wrap {
  aspect-ratio: 1.08 / 1;
  background: linear-gradient(135deg, rgba(49, 87, 76, 0.08), rgba(159, 124, 55, 0.12));
}
.thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.5), transparent 40%),
    linear-gradient(135deg, #e8ddd0, #dbe7e1);
  color: var(--text);
  font-size: 0.9rem;
}
.card-body {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
}
.card-head {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.title {
  margin: 0;
  font-weight: 600;
  line-height: 1.25;
  color: var(--text);
  font-size: 1.15rem;
}
.desc {
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.5;
  min-height: 4.1rem;
}
.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.price {
  color: var(--accent-strong);
  font-size: 1.4rem;
  font-weight: 700;
  font-family: "Iowan Old Style", Georgia, serif;
}
.meta {
  font-size: 0.85rem;
  color: var(--muted);
}
.meta-badge {
  width: fit-content;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  border: 1px solid rgba(58, 48, 36, 0.08);
  background: rgba(255, 255, 255, 0.6);
}
.action-hint {
  padding-top: 0.7rem;
  border-top: 1px solid rgba(58, 48, 36, 0.08);
}
@media (max-width: 720px) {
  .filter-count {
    width: 100%;
    margin-left: 0;
  }
}
</style>
