<template>
  <div class="page-shell">
    <p v-if="pending">加载中…</p>
    <template v-else-if="product">
      <div class="hero">
        <div class="content">
          <div class="gallery glass-card">
            <img v-if="product.cover_image_url" :src="product.cover_image_url" :alt="product.title" class="cover-image">
            <div v-else class="cover-placeholder">暂无产品图</div>
          </div>
          <div class="tag-row">
            <span v-if="product.is_official" class="pill official">官方策展</span>
            <span class="pill">{{ productTypeText(product.product_type) }}</span>
            <span v-if="product.hasDeliveryResource" class="pill">{{ product.resourceCount }} 项资源</span>
            <span v-if="product.hasSourceResource" class="pill">源码资源</span>
          </div>
          <h1>{{ product.title }}</h1>
          <div class="desc markdown-body" v-html="renderedDescription" />
        </div>

        <aside class="buy-card glass-card">
          <p class="card-kicker">Instant Delivery</p>
          <p class="price">整包：{{ (product.price_cents / 100).toFixed(2) }} 元</p>
          <ul class="warn">
            <li v-if="product.hasDeliveryResource">购买后展示完整资源内容，可填写网盘链接、提取码或其他访问说明</li>
            <li v-if="product.hasSourceResource">支持把源码作为独立资源单独配置</li>
            <li>支持自定义工具、教程、模板与资料</li>
          </ul>
          <div class="primary-actions">
            <button type="button" class="cart-btn" @click="addBundleToCart">加入购物车</button>
            <button type="button" class="buy-btn" :disabled="buying" @click="buyBundle">立即购买</button>
          </div>
          <div v-if="product.resources.length" class="resource-list">
            <h2>单项购买</h2>
            <div v-for="resource in product.resources" :key="resource.id" class="resource-item">
              <p class="resource-title">{{ kindText(resource.kind) }}{{ resource.label ? ` · ${resource.label}` : '' }}</p>
              <p class="resource-price">{{ resource.price_cents > 0 ? `${(resource.price_cents / 100).toFixed(2)} 元` : '未设置价格' }}</p>
              <div class="resource-actions">
                <button type="button" class="ghost-btn" :disabled="resource.price_cents < 1" @click="addResourceToCart(resource.id)">
                  加入购物车
                </button>
                <button type="button" :disabled="buying || resource.price_cents < 1" @click="buyResource(resource.id)">
                  购买此项
                </button>
              </div>
            </div>
          </div>
          <NuxtLink class="minor-link" to="/cart">去购物车结算</NuxtLink>
          <p v-if="msg" class="msg">{{ msg }}</p>
        </aside>
      </div>
      <div class="mobile-bar">
        <NuxtLink to="/cart" class="mobile-cart">购物车</NuxtLink>
        <button type="button" class="mobile-add" @click="addBundleToCart">加入购物车</button>
        <button type="button" class="mobile-buy" :disabled="buying" @click="buyBundle">立即购买</button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import MarkdownIt from 'markdown-it'

const route = useRoute()
const id = computed(() => route.params.id as string)
const { addItem } = useCart()
const md = new MarkdownIt({
  breaks: true,
  linkify: true,
})

const { data, pending } = await useFetch(() => `/api/products/${id.value}`, {
  transform: (r: { product: unknown }) => r.product,
})
const product = computed(() => data.value as null | {
  id: number
  title: string
  description: string
  price_cents: number
  cover_image_url: string
  is_official: boolean
  product_type: string
  resourceCount: number
  hasDeliveryResource: boolean
  hasSourceResource: boolean
  resources: Array<{
    id: string
    kind: string
    label: string
    price_cents: number
  }>
})
const renderedDescription = computed(() => md.render(product.value?.description || ''))

const buying = ref(false)
const msg = ref('')

function kindText (kind: string) {
  if (kind === 'binary') { return '可执行程序' }
  if (kind === 'source') { return '源码' }
  if (kind === 'document') { return '文档资料' }
  return '其他资源'
}

function productTypeText (type: string) {
  if (type === 'tutorial') { return '教程' }
  if (type === 'bundle') { return '合集' }
  return '工具'
}

function addBundleToCart () {
  if (!product.value) {
    return
  }
  addItem({
    id: `bundle:${product.value.id}`,
    productId: product.value.id,
    productResourceId: null,
    title: product.value.title,
    subtitle: '整包购买',
    coverImageUrl: product.value.cover_image_url || '',
    price_cents: product.value.price_cents,
    isOfficial: product.value.is_official,
  })
  msg.value = '已加入购物车'
}

function addResourceToCart (productResourceId: string) {
  if (!product.value) {
    return
  }
  const resource = product.value.resources.find(item => item.id === productResourceId)
  if (!resource || resource.price_cents < 1) {
    return
  }
  addItem({
    id: `resource:${product.value.id}:${resource.id}`,
    productId: product.value.id,
    productResourceId: resource.id,
    title: product.value.title,
    subtitle: resource.label ? `${kindText(resource.kind)} · ${resource.label}` : kindText(resource.kind),
    coverImageUrl: product.value.cover_image_url || '',
    price_cents: resource.price_cents,
    isOfficial: product.value.is_official,
  })
  msg.value = '已加入购物车'
}

async function buyBundle () {
  if (!product.value) {
    return
  }
  msg.value = ''
  buying.value = true
  try {
    const r = await $fetch<{ batchId: number }>('/api/cart/checkout', {
      method: 'POST',
      body: {
        items: [{ productId: product.value.id }],
      },
    })
    await navigateTo(`/checkout/batches/${r.batchId}`)
  }
 catch (e: unknown) {
    msg.value = e instanceof Error ? e.message : '请先登录后购买'
  }
 finally {
    buying.value = false
  }
}

async function buyResource (productResourceId: string) {
  if (!product.value) {
    return
  }
  msg.value = ''
  buying.value = true
  try {
    const r = await $fetch<{ batchId: number }>('/api/cart/checkout', {
      method: 'POST',
      body: {
        items: [{ productId: product.value.id, productResourceId }],
      },
    })
    await navigateTo(`/checkout/batches/${r.batchId}`)
  }
  catch (e: unknown) {
    msg.value = e instanceof Error ? e.message : '请先登录后购买'
  }
  finally {
    buying.value = false
  }
}
</script>

<style scoped>
.page-shell {
  gap: 1rem;
}
.card-kicker {
  margin: 0 0 0.6rem;
  color: var(--muted);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  font-size: 0.76rem;
}
.price {
  font-size: 2.3rem;
  font-weight: 700;
  margin: 0;
  font-family: "Iowan Old Style", Georgia, serif;
  line-height: 0.95;
  color: var(--accent-strong);
}
.desc {
  line-height: 1.6;
  margin: 1.2rem 0 0;
}
.official {
  background: rgba(49, 87, 76, 0.12);
  color: var(--accent-strong);
  border-color: rgba(49, 87, 76, 0.14);
}
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 22rem;
  gap: 1.25rem;
  align-items: start;
}
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.gallery {
  margin-bottom: 1.15rem;
  padding: 0.9rem;
}
.cover-image,
.cover-placeholder {
  width: 100%;
  max-height: 28rem;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(49, 87, 76, 0.06), rgba(159, 124, 55, 0.08));
}
.cover-image {
  object-fit: cover;
}
.cover-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 16rem;
  color: var(--muted);
}
.buy-card {
  position: sticky;
  top: 1rem;
  padding: 1.25rem;
}
.warn {
  color: var(--muted);
  font-size: 0.9rem;
  margin: 1rem 0;
  padding-left: 1.25rem;
}
.msg {
  color: var(--danger);
  font-size: 0.9rem;
}
.buy-btn {
  flex: 1;
  padding: 0.75rem 1rem;
  background: var(--surface-ink);
  color: #f8f4ed;
  border: none;
  border-radius: 999px;
  font-weight: 600;
  box-shadow: 0 16px 28px rgba(23, 23, 23, 0.14);
}
.primary-actions,
.resource-actions {
  display: flex;
  gap: 0.75rem;
}
.cart-btn,
.ghost-btn {
  flex: 1;
  padding: 0.75rem 1rem;
  border-radius: 999px;
  border: 1px solid rgba(49, 87, 76, 0.16);
  background: rgba(49, 87, 76, 0.08);
  color: var(--accent-strong);
  font-weight: 600;
}
.minor-link {
  display: inline-block;
  margin-top: 1rem;
  font-size: 0.9rem;
}
.mobile-bar {
  display: none;
}
.resource-list {
  margin-top: 1rem;
  border-top: 1px solid rgba(58, 48, 36, 0.08);
  padding-top: 1rem;
}
.resource-item {
  padding: 0.85rem 0;
  border-bottom: 1px solid rgba(58, 48, 36, 0.06);
}
.resource-title,
.resource-price {
  margin: 0.2rem 0;
}
.resource-price {
  color: var(--muted);
  font-size: 0.9rem;
}
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  margin-top: 1.2rem;
}
.markdown-body :deep(code) {
  background: rgba(23, 23, 23, 0.05);
  padding: 0.15rem 0.32rem;
  border-radius: 8px;
}
button {
  padding: 0.5rem 1rem;
  cursor: pointer;
}
@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .buy-card {
    position: static;
    margin-bottom: 5rem;
  }
  .mobile-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    display: grid;
    grid-template-columns: 5.5rem 1fr 1fr;
    gap: 0;
    background: rgba(255, 252, 247, 0.92);
    border-top: 1px solid rgba(58, 48, 36, 0.08);
    box-shadow: 0 -8px 26px rgba(0, 0, 0, 0.08);
    backdrop-filter: blur(14px);
  }
  .mobile-cart,
  .mobile-add,
  .mobile-buy {
    min-height: 3.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    border: none;
    border-radius: 0;
    font-weight: 600;
  }
  .mobile-cart {
    color: var(--text);
    background: transparent;
  }
  .mobile-add {
    background: rgba(49, 87, 76, 0.08);
    color: var(--accent-strong);
  }
  .mobile-buy {
    background: var(--surface-ink);
    color: #f8f4ed;
  }
}
</style>
