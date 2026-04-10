<template>
  <div class="page-shell">
    <section class="page-hero">
      <span class="page-kicker">Seller Workspace</span>
      <h1>经营你的数字产品，同时保留买家视角。</h1>
      <p class="page-intro">这里把工具管理、审核状态、成交订单、收入与个人购买记录放进同一个卖家工作台。</p>
      <p class="status">当前状态：<strong>{{ statusLabel }}</strong></p>
    </section>

    <div class="grid">
      <NuxtLink to="/seller/products" class="card link-card">
        <p class="card-kicker">Catalog</p>
        <h2>工具数</h2>
        <p class="num">{{ products.length }}</p>
        <p class="meta">含待审核、被驳回和已上架工具</p>
      </NuxtLink>

      <NuxtLink :to="canPublish ? '/seller/products/new' : '/seller/apply'" class="card link-card">
        <p class="card-kicker">Review</p>
        <h2>待审核工具</h2>
        <p class="num">{{ pendingProductCount }}</p>
        <p class="meta">{{ canPublish ? '新提交或修改后的工具会先进入审核' : '先完成卖家申请，审核通过后才能发布' }}</p>
      </NuxtLink>

      <NuxtLink to="/seller/orders" class="card link-card">
        <p class="card-kicker">Sales</p>
        <h2>卖出订单</h2>
        <p class="num">{{ paidOrderCount }}</p>
        <p class="meta">查看买家下单后的成交记录</p>
      </NuxtLink>

      <NuxtLink to="/account/orders" class="card link-card">
        <p class="card-kicker">Buyer View</p>
        <h2>我买到的订单</h2>
        <p class="num">{{ purchasedOrderCount }}</p>
        <p class="meta">卖家账号同时也是普通买家，可直接查看自己购买的内容</p>
      </NuxtLink>

      <NuxtLink to="/seller/ledger" class="card link-card">
        <p class="card-kicker">Revenue</p>
        <h2>累计收入</h2>
        <p class="num">{{ (totalSellerCents / 100).toFixed(2) }}</p>
        <p class="meta">当前卖家分成金额</p>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data: statusData } = await useFetch('/api/seller/status', {
  server: false,
  default: () => ({ canPublish: false, sellerStatus: 'none', mode: 'none' }),
})
const { data: productsData } = await useFetch('/api/seller/products', {
  server: false,
  default: () => ({ products: [] }),
})
const { data: ledgerData } = await useFetch('/api/seller/ledger', {
  server: false,
  default: () => ({ totalSellerCents: 0, recentOrders: [] }),
})
const { data: ordersData } = await useFetch('/api/orders', {
  server: false,
  default: () => ({ orders: [] }),
})

const products = computed(() => (productsData.value?.products ?? []) as Array<{ published: boolean, review_status?: string }>)
const pendingProductCount = computed(() => products.value.filter(item => item.review_status === 'pending').length)
const totalSellerCents = computed(() => ledgerData.value?.totalSellerCents ?? 0)
const paidOrderCount = computed(() => (ledgerData.value?.recentOrders ?? []).length)
const purchasedOrderCount = computed(() => ((ordersData.value?.orders ?? []) as Array<unknown>).length)
const canPublish = computed(() => statusData.value?.canPublish ?? false)
const sellerStatus = computed(() => statusData.value?.sellerStatus ?? 'none')
const mode = computed(() => statusData.value?.mode ?? 'none')
const statusLabel = computed(() => {
  if (mode.value === 'official') {
    return '官方/管理员，可直接发布'
  }
  if (sellerStatus.value === 'approved') {
    return '卖家已审核通过'
  }
  if (sellerStatus.value === 'pending') {
    return '卖家审核中'
  }
  if (sellerStatus.value === 'rejected') {
    return '卖家申请未通过'
  }
  return '未申请卖家身份'
})
</script>

<style scoped>
.status {
  margin: 1rem 0 0;
  color: var(--muted);
}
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
  color: inherit;
  text-decoration: none;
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
</style>
