<template>
  <div class="page-shell home">
    <section class="page-hero hero">
      <span class="page-kicker">Playful Creator Market</span>
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="sticker">精选工具，也精选氛围</span>
          <h1>把工具、教程与数字资源，做成一个让创作者愿意逛、愿意买、也愿意留下来的市场。</h1>
          <p class="page-intro">
            `Geom Shop` 不想做一个冷冰冰的资源清单，而是把浏览、下单、交付、卖家经营与后台审核，包装成一条清晰又轻松的购买路径。页面更像创作者橱窗，而不是后台表单的延伸。
          </p>
          <div class="hero-actions">
            <NuxtLink to="/products" class="cta-button">开始浏览资源</NuxtLink>
            <NuxtLink v-if="me && primaryRole !== 'admin'" :to="primaryRole === 'seller' ? '/seller' : '/account'" class="ghost-button">
              {{ primaryRole === 'seller' ? '进入卖家中心' : '查看我的购买' }}
            </NuxtLink>
            <NuxtLink v-else-if="me && primaryRole === 'admin'" to="/official" class="ghost-button">进入后台总控台</NuxtLink>
            <NuxtLink v-else to="/auth/login" class="ghost-button">登录后开始使用</NuxtLink>
          </div>
          <div class="hero-mini-grid">
            <article class="mini-card soft-panel">
              <p>发现方式</p>
              <strong>像逛创作者商店</strong>
              <span>封面、标签、资源类型一眼看懂</span>
            </article>
            <article class="mini-card soft-panel">
              <p>成交方式</p>
              <strong>像真正的收银台</strong>
              <span>支持购物车、统一支付与即时交付</span>
            </article>
          </div>
        </div>

        <aside class="glass-card feature-panel">
          <div class="panel-top">
            <p class="feature-kicker">当前身份</p>
            <span class="feature-dot" />
          </div>
          <p class="feature-role">{{ me ? roleLabel : '访客' }}</p>
          <p class="feature-email">{{ me ? me.email : '登录后自动匹配买家 / 卖家 / 管理员入口' }}</p>
          <div class="feature-stack">
            <div class="feature-line">
              <span>01</span>
              <p>从策展卡片发现内容，不需要先点进去猜值不值得买。</p>
            </div>
            <div class="feature-line">
              <span>02</span>
              <p>购买后直接到账资源链接、提取码或交付说明。</p>
            </div>
            <div class="feature-line">
              <span>03</span>
              <p>卖家、买家、管理员入口都在同一套视觉里切换。</p>
            </div>
          </div>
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
        <p class="metric-value">轻</p>
        <p class="metric-note">从挑选资源、加购到查看交付，一条线完成，没有跳散的流程感。</p>
      </article>
      <article class="glass-card metric-card">
        <p class="metric-label">卖家经营</p>
        <p class="metric-value">稳</p>
        <p class="metric-note">提交工具、等待审核、正式上架，卖家经营路径清楚且可信。</p>
      </article>
      <article class="glass-card metric-card">
        <p class="metric-label">平台管理</p>
        <p class="metric-value">准</p>
        <p class="metric-note">官方后台统一看申请、审核、订单与指标，不需要在多个系统间切换。</p>
      </article>
    </section>

    <section class="curation-strip soft-panel">
      <div>
        <span class="page-kicker">Curation Notes</span>
        <h2>首页应该像创作者展台，而不是商品数据库。</h2>
      </div>
      <div class="curation-points">
        <span>封面优先</span>
        <span>标签直观</span>
        <span>角色入口分层</span>
        <span>支付体验连续</span>
      </div>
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
          <p class="role-text">从发现资源到完成支付，再到查看已购交付，整个过程像在一个精心布置的店里往前走。</p>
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
          <p class="role-text">卖家仍然保留买家视角，但会多出发布、管理、订单与收入这条经营线。</p>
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
          <p class="role-text">管理员不参与前台购物逻辑，只专注于审核、统计与平台状态管理，保证秩序和质量。</p>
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
  gap: 1.6rem;
}
.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(18rem, 0.8fr);
  gap: 1.35rem;
  align-items: end;
}
.hero-copy {
  position: relative;
  z-index: 1;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 1.4rem;
}
.hero-mini-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 1.1rem;
}
.mini-card {
  padding: 1rem 1.05rem;
}
.mini-card p,
.mini-card strong,
.mini-card span {
  display: block;
}
.mini-card p {
  margin: 0;
  color: var(--muted);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}
.mini-card strong {
  margin-top: 0.45rem;
  font-size: 1.06rem;
}
.mini-card span {
  margin-top: 0.3rem;
  color: var(--muted);
  font-size: 0.9rem;
}
.feature-panel {
  padding: 1.3rem;
  align-self: stretch;
  position: relative;
  overflow: hidden;
}
.feature-panel::after {
  content: "";
  position: absolute;
  right: -2rem;
  bottom: -2.4rem;
  width: 8rem;
  height: 8rem;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(255, 190, 122, 0.38), transparent 68%);
}
.feature-kicker,
.role-kicker {
  margin: 0;
  color: var(--muted);
  font-size: 0.78rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.panel-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.feature-dot {
  width: 0.85rem;
  height: 0.85rem;
  border-radius: 999px;
  background: linear-gradient(135deg, #6f5cf2, #4ecdc4);
  box-shadow: 0 0 0 5px rgba(111, 92, 242, 0.1);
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
.feature-stack {
  display: grid;
  gap: 0.7rem;
  margin-top: 1rem;
}
.feature-line {
  display: grid;
  grid-template-columns: 2rem 1fr;
  gap: 0.75rem;
  align-items: start;
}
.feature-line span {
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: rgba(109, 86, 201, 0.1);
  color: var(--accent-strong);
  font-size: 0.76rem;
  font-weight: 800;
}
.feature-line p {
  margin: 0;
  color: var(--muted);
  font-size: 0.92rem;
}
.feature-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 1rem;
}
.curation-strip {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  padding: 1.2rem 1.25rem;
}
.curation-strip h2 {
  margin: 0.7rem 0 0;
  max-width: 36rem;
}
.curation-points {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.curation-points span {
  padding: 0.55rem 0.85rem;
  border-radius: 999px;
  background: rgba(109, 86, 201, 0.08);
  color: var(--accent-strong);
  font-weight: 700;
  font-size: 0.88rem;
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
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(246, 242, 255, 0.82));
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
  border: 1px solid rgba(109, 86, 201, 0.1);
  background: rgba(255, 255, 255, 0.78);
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
  .curation-strip {
    flex-direction: column;
    align-items: flex-start;
  }
}
@media (max-width: 720px) {
  .hero-mini-grid {
    grid-template-columns: 1fr;
  }
}
</style>
