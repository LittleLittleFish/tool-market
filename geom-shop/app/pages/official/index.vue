<template>
  <div class="page-shell">
    <section class="page-hero">
      <span class="page-kicker">Official Control Room</span>
      <h1>平台状态、审核与运营数据，在这里集中决策。</h1>
      <p class="page-intro">官方后台不参与前台购物，而是专注于审核卖家申请、审核工具、观察访问趋势和管理平台秩序。</p>
    </section>

    <div class="grid">
      <NuxtLink to="/admin/sellers" class="card link-card">
        <p class="card-kicker">Applications</p>
        <h2>卖家申请审核</h2>
        <p class="num">{{ overview.pendingSellerCount }}</p>
        <p class="meta">待处理的买家转卖家申请</p>
      </NuxtLink>

      <NuxtLink to="/admin/products" class="card link-card">
        <p class="card-kicker">Product Review</p>
        <h2>工具审核</h2>
        <p class="num">{{ overview.pendingProductCount }}</p>
        <p class="meta">待审核的卖家工具</p>
      </NuxtLink>

      <NuxtLink to="/admin/orders" class="card link-card">
        <p class="card-kicker">Orders</p>
        <h2>平台订单</h2>
        <p class="num">{{ overview.orderCount }}</p>
        <p class="meta">买家、卖家、官方全部订单都汇总在这里</p>
      </NuxtLink>

      <NuxtLink to="/official#visits-panel" class="card link-card">
        <p class="card-kicker">Traffic</p>
        <h2>今日访问量</h2>
        <p class="num">{{ overview.todayVisitCount }}</p>
        <p class="meta">今日支付 ¥{{ (overview.todayPaidAmountCents / 100).toFixed(2) }}</p>
      </NuxtLink>
    </div>

    <section class="panel">
      <h2>核心统计</h2>
      <div class="stats">
        <div class="stat"><strong>{{ overview.userCount }}</strong><span>总用户</span></div>
        <div class="stat"><strong>{{ overview.sellerCount }}</strong><span>已通过卖家</span></div>
        <div class="stat"><strong>{{ overview.paidOrderCount }}</strong><span>已支付订单</span></div>
        <div class="stat"><strong>{{ overview.publishedProductCount }}</strong><span>已上架工具</span></div>
      </div>
    </section>

    <section id="visits-panel" class="panel">
      <h2>今日热门页面</h2>
      <p v-if="!recentVisits.length" class="empty">今天还没有访问记录。</p>
      <ul v-else class="rows">
        <li v-for="item in recentVisits" :key="item.path">
          <span>{{ item.path }}</span>
          <strong>{{ item.count }}</strong>
        </li>
      </ul>
    </section>

    <section class="panel">
      <h2>最近卖家申请</h2>
      <ul class="rows">
        <li v-for="item in recentSellerApplications" :key="`${item.id}`">
          <span>{{ item.display_name || item.email }} · {{ item.email }}</span>
          <strong>{{ sellerStatusText(item.status) }}</strong>
        </li>
      </ul>
    </section>

    <section class="panel">
      <h2>最近工具审核状态</h2>
      <ul class="rows">
        <li v-for="item in recentProductReviews" :key="`${item.id}`">
          <span>{{ item.title }} · {{ item.seller_name }}</span>
          <strong>{{ productStatusText(item.review_status) }}</strong>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
const { data } = await useFetch('/api/admin/dashboard', {
  server: false,
  default: () => ({
    overview: {
      userCount: 0,
      orderCount: 0,
      paidOrderCount: 0,
      sellerCount: 0,
      pendingSellerCount: 0,
      pendingProductCount: 0,
      publishedProductCount: 0,
      todayVisitCount: 0,
      todayPaidAmountCents: 0,
    },
    recentVisits: [],
    recentSellerApplications: [],
    recentProductReviews: [],
  }),
})

const overview = computed(() => data.value?.overview ?? {
  userCount: 0,
  orderCount: 0,
  paidOrderCount: 0,
  sellerCount: 0,
  pendingSellerCount: 0,
  pendingProductCount: 0,
  publishedProductCount: 0,
  todayVisitCount: 0,
  todayPaidAmountCents: 0,
})
const recentVisits = computed(() => (data.value?.recentVisits ?? []) as Array<{ path: string, count: number }>)
const recentSellerApplications = computed(() => (data.value?.recentSellerApplications ?? []) as Array<Record<string, unknown>>)
const recentProductReviews = computed(() => (data.value?.recentProductReviews ?? []) as Array<Record<string, unknown>>)

function sellerStatusText (status: unknown) {
  if (status === 'approved') {
    return '已通过'
  }
  if (status === 'rejected') {
    return '已驳回'
  }
  return '待审核'
}

function productStatusText (status: unknown) {
  if (status === 'approved') {
    return '已通过'
  }
  if (status === 'rejected') {
    return '已驳回'
  }
  return '待审核'
}
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 1rem;
}
.card {
  padding: 1.15rem;
  border: 1px solid rgba(58, 48, 36, 0.12);
  border-radius: 24px;
  background: rgba(255, 252, 247, 0.82);
  box-shadow: 0 18px 36px rgba(33, 27, 21, 0.08);
}
.link-card {
  display: block;
  text-decoration: none;
  color: inherit;
}
.link-card:hover {
  transform: translateY(-3px);
  border-color: rgba(49, 87, 76, 0.18);
  box-shadow: 0 26px 48px rgba(33, 27, 21, 0.12);
}
.card-kicker {
  margin: 0;
  color: var(--muted);
  font-size: 0.76rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.num {
  font-size: 2.2rem;
  font-weight: 700;
  margin: 0.45rem 0 0;
  font-family: "Iowan Old Style", Georgia, serif;
  line-height: 0.95;
}
.meta {
  color: var(--muted);
  font-size: 0.9rem;
}
.panel {
  padding: 1.15rem;
  border: 1px solid rgba(58, 48, 36, 0.12);
  border-radius: 24px;
  background: rgba(255, 252, 247, 0.82);
  box-shadow: 0 18px 36px rgba(33, 27, 21, 0.08);
}
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
  gap: 0.75rem;
}
.stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.95rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.58);
}
.stat strong {
  font-size: 1.7rem;
  font-family: "Iowan Old Style", Georgia, serif;
}
.rows {
  list-style: none;
  margin: 0;
  padding: 0;
}
.rows li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 0;
  border-bottom: 1px solid rgba(58, 48, 36, 0.08);
}
.rows li:last-child {
  border-bottom: none;
}
.empty {
  color: var(--muted);
}
</style>
