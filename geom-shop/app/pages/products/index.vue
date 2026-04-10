<template>
  <div class="page-shell">
    <section class="page-hero">
      <span class="page-kicker">Discover Creator Assets</span>
      <h1>像逛创作者选物店一样，找到真正想买的数字资源。</h1>
      <p class="page-intro">这里把官方策展和卖家发布放在同一张货架上，但保留足够清晰的标签、价格与内容类型，帮助你先感受，再决定。</p>
    </section>

    <div class="filters glass-card">
      <div class="filter-group">
        <button type="button" :class="{ active: filter === 'all' }" @click="filter = 'all'">全部内容</button>
        <button type="button" :class="{ active: filter === 'official' }" @click="filter = 'official'">官方策展</button>
        <button type="button" :class="{ active: filter === 'seller' }" @click="filter = 'seller'">卖家发布</button>
      </div>
      <span class="filter-count">{{ products.length }} 个结果</span>
    </div>

    <p v-if="pending">加载中…</p>
    <p v-else-if="!products.length" class="empty">当前筛选下暂无资源。</p>
    <div v-else class="grid">
      <NuxtLink v-for="p in products" :key="p.id" :to="`/products/${p.id}`" class="card">
        <div class="thumb-wrap">
          <img v-if="p.cover_image_url" :src="p.cover_image_url" :alt="p.title" class="thumb">
          <div v-else class="thumb placeholder">
            <span>{{ p.is_official ? '官方策展' : '创作者发布' }}</span>
          </div>
          <div class="thumb-badge">
            <span>{{ p.is_official ? '精选' : '新作' }}</span>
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
            <span class="meta type-pill">{{ typeText(p.product_type) }}</span>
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
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.9rem;
}
.filter-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.filters button {
  padding: 0.62rem 1rem;
  border: 1px solid rgba(109, 86, 201, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  color: var(--muted);
  font-weight: 700;
}
.filters button.active {
  background: linear-gradient(135deg, #6f5cf2, #4f8cff);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 12px 24px rgba(90, 104, 240, 0.24);
}
.filter-count {
  color: var(--muted);
  font-size: 0.9rem;
  font-weight: 600;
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
  border: 1px solid rgba(109, 86, 201, 0.12);
  border-radius: 28px;
  overflow: hidden;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(248, 244, 255, 0.88));
  box-shadow: 0 18px 38px rgba(88, 67, 135, 0.12);
  min-height: 100%;
  transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
}
.card:hover {
  transform: translateY(-4px);
  border-color: rgba(109, 86, 201, 0.2);
  box-shadow: 0 28px 58px rgba(88, 67, 135, 0.16);
}
.thumb-wrap {
  position: relative;
  aspect-ratio: 1.08 / 1;
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.54), transparent 30%),
    linear-gradient(135deg, rgba(111, 92, 242, 0.12), rgba(255, 211, 118, 0.22));
}
.thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.thumb-badge {
  position: absolute;
  left: 0.9rem;
  top: 0.9rem;
}
.thumb-badge span {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 0.75rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  color: var(--accent-strong);
  border: 1px solid rgba(109, 86, 201, 0.1);
  font-size: 0.8rem;
  font-weight: 800;
}
.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.68), transparent 40%),
    linear-gradient(135deg, #ffe1d8, #e5e9ff);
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
  font-size: 1.18rem;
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
  font-size: 1.48rem;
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
  border: 1px solid rgba(109, 86, 201, 0.08);
  background: rgba(255, 255, 255, 0.76);
}
.type-pill {
  padding: 0.4rem 0.72rem;
  border-radius: 999px;
  background: rgba(111, 92, 242, 0.08);
  color: var(--accent-strong);
  font-weight: 700;
}
.action-hint {
  padding-top: 0.7rem;
  border-top: 1px solid rgba(109, 86, 201, 0.08);
}
@media (max-width: 720px) {
  .filter-count {
    width: 100%;
  }
}
</style>
