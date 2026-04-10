<template>
  <div class="page-shell home">
    <section class="page-hero hero">
      <span class="page-kicker">Premium Creator Market</span>
      <div class="hero-grid">
        <div>
          <h1>把工具、教程与数字资源，做成真正能成交的创作者市场。</h1>
          <p class="page-intro">
            这里不是杂乱的资源堆，而是一套完整的数字资产交易流程。浏览、下单、统一支付、订单交付、卖家经营、后台审核，全都围绕“内容品质”和“可信成交”展开。
          </p>
          <div class="hero-actions">
            <NuxtLink to="/products" class="primary-link">开始浏览资源</NuxtLink>
            <NuxtLink v-if="me && primaryRole !== 'admin'" :to="primaryRole === 'seller' ? '/seller' : '/account'" class="secondary-link">
              {{ primaryRole === 'seller' ? '进入卖家中心' : '查看我的购买' }}
            </NuxtLink>
            <NuxtLink v-else-if="me && primaryRole === 'admin'" to="/official" class="secondary-link">进入后台总控台</NuxtLink>
            <NuxtLink v-else to="/auth/login" class="secondary-link">登录后开始使用</NuxtLink>
          </div>
        </div>

        <aside class="glass-card feature-panel">
          <p class="feature-kicker">当前身份</p>
          <p class="feature-role">{{ me ? roleLabel : '访客' }}</p>
          <p class="feature-email">{{ me ? me.email : '登录后自动匹配买家 / 卖家 / 管理员入口' }}</p>
          <div class="feature-pills">
            <span class="pill">统一支付单</span>
            <span class="pill">购买后资源交付</span>
            <span class="pill">卖家审核</span>
            <span class="pill">后台总控</span>
          </div>
        </aside>
      </div>
    </section>

    <section class="metric-grid">
      <article class="glass-card metric-card">
        <p class="metric-label">买家体验</p>
        <p class="metric-value">01</p>
        <p class="metric-note">挑选资源、加购、统一支付后，直接在订单里查看交付链接。</p>
      </article>
      <article class="glass-card metric-card">
        <p class="metric-label">卖家经营</p>
        <p class="metric-value">02</p>
        <p class="metric-note">卖家提交工具后进入审核，审核通过才会公开展示并开始成交。</p>
      </article>
      <article class="glass-card metric-card">
        <p class="metric-label">平台管理</p>
        <p class="metric-value">03</p>
        <p class="metric-note">官方后台统一查看订单、申请、访问量和工具审核状态。</p>
      </article>
    </section>

    <section class="role-section">
      <div class="section-head">
        <span class="page-kicker">Role Based Flow</span>
        <h2>不同角色进入同一平台，但入口清晰、职责分明。</h2>
      </div>

      <div class="grid">
        <section v-if="!me || primaryRole === 'buyer'" class="glass-card role-card">
          <p class="role-kicker">Buyer</p>
          <h3>买家路径</h3>
          <p class="role-text">从发现资源到完成支付，再到查看已购交付，路径完整且不跳脱。</p>
          <div class="role-links">
            <NuxtLink to="/products">浏览工具</NuxtLink>
            <NuxtLink to="/cart">查看购物车</NuxtLink>
            <NuxtLink to="/account/orders">查看订单</NuxtLink>
            <NuxtLink to="/account">我的购买</NuxtLink>
            <NuxtLink to="/seller/apply">申请成为卖家</NuxtLink>
          </div>
        </section>

        <section v-if="!me || primaryRole === 'seller'" class="glass-card role-card">
          <p class="role-kicker">Seller</p>
          <h3>卖家路径</h3>
          <p class="role-text">卖家仍然是普通买家，同时拥有发布、管理、订单与收入视角。</p>
          <div class="role-links">
            <NuxtLink to="/seller">进入卖家中心</NuxtLink>
            <NuxtLink to="/seller/products/new">发布工具</NuxtLink>
            <NuxtLink to="/seller/products">管理工具</NuxtLink>
            <NuxtLink to="/account/orders">查看我购买的订单</NuxtLink>
          </div>
        </section>

        <section v-if="!me || primaryRole === 'admin'" class="glass-card role-card">
          <p class="role-kicker">Official</p>
          <h3>{{ me ? '管理员路径' : '后台管理路径' }}</h3>
          <p class="role-text">管理员不参与前台购物逻辑，只专注于审核、统计与平台状态管理。</p>
          <div class="role-links">
            <NuxtLink to="/official">查看后台总控台</NuxtLink>
            <NuxtLink to="/admin/sellers">卖家审核</NuxtLink>
            <NuxtLink to="/admin/products">工具审核</NuxtLink>
            <NuxtLink to="/admin/orders">订单管理</NuxtLink>
          </div>
        </section>
      </div>
    </section>

    <p class="hint">演示管理员：<code>admin@demo.local</code> / <code>demo123</code>（仅空库首次种子）</p>
  </div>
</template>

<script setup lang="ts">
type Me = {
  email: string
  roles?: string[]
}

const { data, refresh: refreshMe } = await useFetch<{ user: Me | null }>('/api/auth/me', {
  server: false,
  default: () => ({ user: null }),
})
const { data: sellerData, refresh: refreshSeller } = await useFetch<{ sellerStatus?: 'approved' | 'pending' | 'rejected' | 'none' }>('/api/seller/status', {
  server: false,
  default: () => ({ sellerStatus: 'none' }),
})

const me = computed(() => data.value?.user ?? null)
const primaryRole = computed<'buyer' | 'seller' | 'admin' | 'guest'>(() => {
  const roles = me.value?.roles ?? []
  if (roles.includes('admin')) {
    return 'admin'
  }
  if (roles.includes('seller') || sellerData.value?.sellerStatus === 'approved') {
    return 'seller'
  }
  if (roles.includes('buyer')) {
    return 'buyer'
  }
  return 'guest'
})
const roleLabel = computed(() => {
  if (primaryRole.value === 'admin') {
    return '管理员'
  }
  if (primaryRole.value === 'seller') {
    return '卖家'
  }
  if (primaryRole.value === 'buyer') {
    return '普通用户'
  }
  return '访客'
})

function handleWindowFocus () {
  refreshMe()
  refreshSeller()
}

onMounted(() => {
  window.addEventListener('focus', handleWindowFocus)
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', handleWindowFocus)
})
</script>

<style scoped>
.home {
  gap: 1.5rem;
}
.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(18rem, 0.8fr);
  gap: 1.25rem;
  align-items: end;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 1.4rem;
}
.primary-link,
.secondary-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.15rem;
  padding: 0 1.15rem;
  border-radius: 999px;
  text-decoration: none;
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;
}
.primary-link {
  background: var(--surface-ink);
  color: #f7f3ed;
  box-shadow: 0 18px 36px rgba(23, 23, 23, 0.16);
}
.secondary-link {
  background: rgba(255, 255, 255, 0.6);
  color: var(--accent-strong);
  border: 1px solid rgba(49, 87, 76, 0.16);
}
.primary-link:hover,
.secondary-link:hover {
  transform: translateY(-2px);
}
.feature-panel {
  padding: 1.25rem;
  align-self: stretch;
}
.feature-kicker,
.role-kicker {
  margin: 0;
  color: var(--muted);
  font-size: 0.78rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.feature-role {
  margin: 0.6rem 0 0;
  font-family: "Iowan Old Style", Georgia, serif;
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  line-height: 0.95;
}
.feature-email {
  margin: 0.55rem 0 0;
  color: var(--muted);
}
.feature-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 1rem;
}
.section-head h2 {
  margin: 0.9rem 0 0;
  max-width: 42rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}
.role-card {
  padding: 1.25rem;
}
.role-card h3 {
  margin: 0.65rem 0 0;
  font-size: 1.7rem;
}
.role-text {
  margin: 0.7rem 0 1rem;
  color: var(--muted);
}
.role-links {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.role-links a {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.85rem 0.95rem;
  border-radius: 14px;
  border: 1px solid rgba(58, 48, 36, 0.1);
  background: rgba(255, 255, 255, 0.62);
  color: var(--text);
  text-decoration: none;
}
.role-links a::after {
  content: "→";
  color: var(--muted);
}
.hint {
  margin: 0;
  font-size: 0.85rem;
  color: var(--muted);
}
@media (max-width: 900px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
}
</style>
