<template>
  <div class="shell">
    <div class="shell-orb orb-a" />
    <div class="shell-orb orb-b" />
    <header class="nav-shell">
      <div class="nav">
        <NuxtLink to="/" class="brand">
          <span class="brand-mark">GS</span>
          <span class="brand-copy">
            <strong>Geom Shop</strong>
            <span>Creator Assets Market</span>
          </span>
        </NuxtLink>
      <nav class="links">
        <NuxtLink to="/products">工具</NuxtLink>
        <NuxtLink v-if="primaryRole !== 'admin'" to="/cart" class="cart-link">
          购物车
          <span v-if="cartCount" class="cart-badge">{{ cartCount }}</span>
        </NuxtLink>
        <NuxtLink v-if="primaryRole === 'buyer'" to="/account">用户中心</NuxtLink>
        <NuxtLink v-if="primaryRole === 'seller'" to="/seller">卖家中心</NuxtLink>
        <NuxtLink v-if="primaryRole === 'seller'" to="/account/orders">我的订单</NuxtLink>
        <NuxtLink v-if="primaryRole === 'admin'" to="/official">官方</NuxtLink>
        <NuxtLink v-if="primaryRole === 'admin'" to="/admin/sellers">管理</NuxtLink>
        <NuxtLink v-if="!me" to="/auth/login">登录</NuxtLink>
        <span v-else class="user">
          <span class="role-badge">当前身份：{{ roleLabel }}</span>
          <span>{{ me.email }}</span>
          ·
          <button type="button" class="linkish" @click="logout">退出</button>
        </span>
      </nav>
      </div>
    </header>
    <main class="main">
      <slot />
    </main>
    <footer class="foot">
      <div>
        <p class="foot-title">为数字工具、教程与可交付资源而建。</p>
        <p class="foot-copy">把浏览、购买、交付、卖家经营与后台审核放进一套真正能落地的流程里。</p>
      </div>
      <div class="foot-links">
        <NuxtLink to="/legal/terms">用户协议</NuxtLink>
        <NuxtLink to="/legal/privacy">隐私</NuxtLink>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
type Me = {
  email: string
  roles?: string[]
}

const route = useRoute()
const me = ref<Me | null>(null)
const sellerStatus = ref<'approved' | 'pending' | 'rejected' | 'none'>('none')
const { count: cartCount, load: loadCart } = useCart()
const primaryRole = computed<'buyer' | 'seller' | 'admin' | 'guest'>(() => {
  const roles = me.value?.roles ?? []
  if (roles.includes('admin')) {
    return 'admin'
  }
  if (roles.includes('seller') || sellerStatus.value === 'approved') {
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

async function refreshMe () {
  try {
    const { user } = await $fetch<{ user: Me | null }>('/api/auth/me')
    me.value = user
  }
 catch {
    me.value = null
  }
}

async function refreshSellerStatus () {
  try {
    const data = await $fetch<{ sellerStatus?: 'approved' | 'pending' | 'rejected' | 'none' }>('/api/seller/status')
    sellerStatus.value = data.sellerStatus ?? 'none'
  }
  catch {
    sellerStatus.value = 'none'
  }
}

async function refreshIdentityState () {
  await Promise.all([
    refreshMe(),
    refreshSellerStatus(),
  ])
}

function handleWindowFocus () {
  refreshIdentityState()
}

onMounted(() => {
  refreshIdentityState()
  loadCart()
  window.addEventListener('focus', handleWindowFocus)
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', handleWindowFocus)
})

watch(() => route.fullPath, () => {
  refreshIdentityState()
})

async function logout () {
  await $fetch('/api/auth/logout', { method: 'POST' })
  me.value = null
  sellerStatus.value = 'none'
  await navigateTo('/auth/login?loggedOut=1')
}

provide('refreshMe', refreshMe)
</script>

<style scoped>
.shell {
  position: relative;
  overflow: clip;
  min-height: 100vh;
}
.shell-orb {
  position: fixed;
  z-index: 0;
  pointer-events: none;
  border-radius: 999px;
  filter: blur(10px);
  opacity: 0.7;
}
.orb-a {
  top: 5.5rem;
  left: -3rem;
  width: 12rem;
  height: 12rem;
  background: radial-gradient(circle, rgba(255, 196, 167, 0.6), transparent 70%);
}
.orb-b {
  right: -1rem;
  top: 18rem;
  width: 14rem;
  height: 14rem;
  background: radial-gradient(circle, rgba(184, 216, 255, 0.54), transparent 68%);
}
.nav-shell {
  position: sticky;
  top: 0;
  z-index: 40;
  padding: 1rem 1.25rem 0;
}
.nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  max-width: 74rem;
  margin: 0 auto;
  padding: 0.95rem 1.2rem;
  border: 1px solid rgba(109, 86, 201, 0.12);
  border-radius: 26px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.86), rgba(246, 241, 255, 0.8));
  backdrop-filter: blur(18px);
  box-shadow: 0 18px 44px rgba(90, 70, 140, 0.12);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.9rem;
  text-decoration: none;
  color: var(--text);
}
.brand-mark {
  width: 2.6rem;
  height: 2.6rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
  background: linear-gradient(135deg, #6f5cf2, #4ecdc4);
  color: #fff;
  font-family: "Iowan Old Style", Georgia, serif;
  font-size: 1.05rem;
  letter-spacing: 0.06em;
  box-shadow: 0 14px 24px rgba(93, 84, 234, 0.24);
}
.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}
.brand-copy strong {
  font-family: "Iowan Old Style", Georgia, serif;
  font-size: 1.05rem;
  font-weight: 700;
}
.brand-copy span:last-child {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 0.75rem;
  align-items: center;
  margin-left: auto;
  font-size: 0.9rem;
}
.links :deep(a) {
  display: inline-flex;
  align-items: center;
  min-height: 2.45rem;
  padding: 0 0.85rem;
  border-radius: 999px;
  color: var(--muted);
  text-decoration: none;
  transition: background 160ms ease, color 160ms ease, transform 160ms ease, box-shadow 160ms ease;
}
.links :deep(a:hover),
.links :deep(a.router-link-active) {
  background: rgba(109, 86, 201, 0.12);
  color: var(--accent-strong);
  transform: translateY(-1px);
  box-shadow: inset 0 0 0 1px rgba(109, 86, 201, 0.08);
}
.main {
  max-width: 74rem;
  margin: 0 auto;
  padding: 1.4rem 1.25rem 4rem;
  position: relative;
  z-index: 1;
}
.foot {
  max-width: 74rem;
  margin: 0 auto;
  padding: 0 1.25rem 2.5rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-end;
  color: var(--muted);
  font-size: 0.9rem;
  position: relative;
  z-index: 1;
}
.foot-title,
.foot-copy {
  margin: 0;
}
.foot-title {
  font-family: "Iowan Old Style", Georgia, serif;
  color: var(--text);
  font-size: 1rem;
}
.foot-copy {
  margin-top: 0.3rem;
  max-width: 34rem;
}
.foot-links {
  display: inline-flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.user {
  font-size: 0.85rem;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.role-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: rgba(109, 86, 201, 0.12);
  color: var(--accent-strong);
  font-weight: 600;
}
.linkish {
  background: none;
  border: none;
  padding: 0;
  color: var(--accent);
  cursor: pointer;
  font: inherit;
  text-decoration: underline;
}
.cart-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.cart-badge {
  min-width: 1.1rem;
  height: 1.1rem;
  padding: 0 0.3rem;
  border-radius: 999px;
  background: linear-gradient(135deg, #ff8a65, #ffcd73);
  color: #5e3310;
  font-size: 0.72rem;
  line-height: 1.1rem;
  text-align: center;
  font-weight: 700;
}
@media (max-width: 720px) {
  .nav-shell {
    padding-top: 0.75rem;
  }
  .nav {
    border-radius: 18px;
  }
  .brand-copy span:last-child {
    display: none;
  }
  .foot {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
