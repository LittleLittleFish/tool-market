<template>
  <div>
    <h1>工具审核</h1>
    <p class="sub">这里审核卖家提交的工具。只有通过后，工具才会在前台展示给买家。</p>
    <p v-if="err" class="err">{{ err }}</p>

    <div v-else class="cards">
      <article v-for="item in rows" :key="item.id" class="card">
        <div class="top">
          <div>
            <p class="title">{{ item.title }}</p>
            <p class="meta">{{ item.seller_name }} · {{ item.seller_email }}</p>
          </div>
          <p class="status" :class="String(item.review_status)">{{ statusText(item.review_status) }}</p>
        </div>
        <p class="meta">价格 ¥{{ (Number(item.price_cents) / 100).toFixed(2) }} · 类型 {{ item.product_type }}</p>
        <p v-if="item.review_note" class="note">驳回说明：{{ item.review_note }}</p>
        <div class="actions">
          <NuxtLink class="ghost" :to="`/seller/products/${item.id}/edit`">查看工具内容</NuxtLink>
          <button
            v-if="item.review_status !== 'approved'"
            type="button"
            class="primary"
            @click="approve(Number(item.id))"
          >
            通过
          </button>
          <button
            v-if="item.review_status !== 'rejected'"
            type="button"
            class="danger"
            @click="reject(Number(item.id))"
          >
            驳回
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
const err = ref('')
const rows = ref<Array<Record<string, unknown>>>([])

async function load () {
  try {
    const r = await $fetch<{ products: Array<Record<string, unknown>> }>('/api/admin/products')
    rows.value = r.products
  }
  catch (e: unknown) {
    err.value = e instanceof Error ? e.message : '需要管理员'
  }
}

onMounted(load)

function statusText (status: unknown) {
  if (status === 'approved') {
    return '已通过'
  }
  if (status === 'rejected') {
    return '已驳回'
  }
  return '待审核'
}

async function approve (id: number) {
  await $fetch(`/api/admin/products/${id}/approve`, { method: 'POST' })
  await load()
}

async function reject (id: number) {
  const note = window.prompt('填写驳回原因（可选）', '请补充说明、截图或更清晰的资源介绍后再提交')
  await $fetch(`/api/admin/products/${id}/reject`, {
    method: 'POST',
    body: { note: note || '' },
  })
  await load()
}
</script>

<style scoped>
.sub,
.meta,
.note,
.err {
  color: #666;
}
.cards {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
}
.card {
  background: #fff;
  border: 1px solid #ececec;
  border-radius: 12px;
  padding: 1rem;
}
.top,
.actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}
.top {
  align-items: flex-start;
}
.title,
.meta,
.status,
.note {
  margin: 0;
}
.title {
  font-size: 1rem;
  font-weight: 700;
}
.status {
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: #f5f5f5;
}
.status.pending {
  background: #fff3ef;
  color: #d9480f;
}
.status.approved {
  background: #eefbf1;
  color: #2b8a3e;
}
.status.rejected {
  background: #fff1f0;
  color: #cf1322;
}
.actions {
  margin-top: 1rem;
  justify-content: flex-end;
}
.primary,
.danger,
.ghost {
  border-radius: 999px;
  padding: 0.55rem 0.95rem;
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
}
.primary {
  background: #111;
  color: #fff;
}
.danger {
  background: #fff1f0;
  color: #cf1322;
  border-color: #ffccc7;
}
.ghost {
  background: #fff;
  color: #333;
  border-color: #ddd;
}
</style>
