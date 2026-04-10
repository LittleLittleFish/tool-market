<template>
  <div class="page-shell">
    <section class="page-hero">
      <span class="page-kicker">Account Overview</span>
      <h1>把购买、会员与角色状态，收在一个清晰的个人工作台里。</h1>
      <p class="page-intro">这里不是堆链接，而是你在平台里的核心入口面板。只保留最常用的 4 个动作。</p>
    </section>

    <div class="grid">
      <NuxtLink to="/cart" class="card link-card">
        <p class="card-kicker">Cart</p>
        <h2>购物车</h2>
        <p class="num">{{ cartCount }}</p>
        <p class="meta">这里显示真实购物车中的待结算商品数</p>
      </NuxtLink>

      <NuxtLink to="/account/orders" class="card link-card">
        <p class="card-kicker">Orders</p>
        <h2>全部订单</h2>
        <p class="num">{{ orders.length }}</p>
        <p class="meta">查看全部下单记录和订单详情</p>
      </NuxtLink>

      <NuxtLink to="/account/membership" class="card link-card">
        <p class="card-kicker">Membership</p>
        <h2>会员</h2>
        <p class="num">{{ subscriptions.length }}</p>
        <p class="meta">查看会员权益、当前状态和开通入口</p>
      </NuxtLink>

      <NuxtLink :to="sellerEntryLink" class="card link-card">
        <p class="card-kicker">Seller Status</p>
        <h2>{{ sellerEntryTitle }}</h2>
        <p class="num">{{ sellerLabel }}</p>
        <p class="meta">{{ sellerEntryMeta }}</p>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const { count: cartCount, load: loadCart } = useCart()

const { data: ordersData } = await useFetch('/api/orders', {
  server: false,
  default: () => ({ orders: [] }),
})
const { data: subData } = await useFetch('/api/membership/status', {
  server: false,
  default: () => ({ subscriptions: [] }),
})
const { data: sellerData, refresh: refreshSeller } = await useFetch('/api/seller/status', {
  server: false,
  default: () => ({ sellerStatus: 'none' }),
})

const orders = computed(() => ordersData.value?.orders ?? [])
const subscriptions = computed(() => subData.value?.subscriptions ?? [])
const sellerStatus = computed(() => sellerData.value?.sellerStatus ?? 'none')
const sellerLabel = computed(() => {
  const status = sellerStatus.value
  if (status === 'approved') {
    return '已通过'
  }
  if (status === 'pending') {
    return '审核中'
  }
  if (status === 'rejected') {
    return '未通过'
  }
  return '去申请'
})
const sellerEntryLink = computed(() => sellerStatus.value === 'approved' ? '/seller' : '/seller/apply')
const sellerEntryTitle = computed(() => sellerStatus.value === 'approved' ? '卖家中心' : '申请成为卖家')
const sellerEntryMeta = computed(() => sellerStatus.value === 'approved'
  ? '已通过审核，可发布工具并查看卖出订单'
  : '申请后即可发布工具并查看卖出订单')

function handleWindowFocus () {
  refreshSeller()
}

onMounted(() => {
  loadCart()
  window.addEventListener('focus', handleWindowFocus)
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', handleWindowFocus)
})
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 1rem;
}
.card {
  display: block;
  padding: 1.15rem;
  border: 1px solid rgba(58, 48, 36, 0.12);
  border-radius: 24px;
  background: rgba(255, 252, 247, 0.82);
  box-shadow: 0 18px 36px rgba(33, 27, 21, 0.08);
}
.link-card {
  color: inherit;
  text-decoration: none;
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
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
