<template>
  <div>
    <h1>会员权益</h1>
    <p class="sub">官方会员可解锁会员资源、查看有效期，并从这里进入开通页。</p>

    <section class="card">
      <h2>你将获得</h2>
      <ul class="benefits">
        <li>解锁官方会员对应的工具和资料</li>
        <li>在有效期内持续访问会员权益资源</li>
        <li>统一在账户中查看会员状态与到期时间</li>
      </ul>
      <NuxtLink class="cta" to="/membership">去开通会员</NuxtLink>
    </section>

    <section class="card">
      <h2>当前状态</h2>
      <p v-if="pending">加载中…</p>
      <ul v-else-if="subs.length" class="list">
        <li v-for="s in subs" :key="s.id as number">
          <strong>{{ s.title }}</strong>
          <span>到期时间：{{ s.expires_at }}</span>
        </li>
      </ul>
      <p v-else class="empty">当前无有效会员订阅。</p>
    </section>
  </div>
</template>

<script setup lang="ts">
const { data, pending } = await useFetch('/api/membership/status', {
  server: false,
  transform: (r: { subscriptions: unknown[] }) => r.subscriptions,
})
const subs = computed(() => (data.value ?? []) as Array<Record<string, unknown>>)
</script>

<style scoped>
.sub,
.empty {
  color: #666;
}
.card {
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 12px;
  padding: 1rem;
  margin-top: 1rem;
}
.benefits {
  padding-left: 1.25rem;
  line-height: 1.9;
}
.list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.list li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f1f1f1;
}
.list li:last-child {
  border-bottom: none;
}
.cta {
  display: inline-flex;
  margin-top: 0.75rem;
  padding: 0.6rem 1rem;
  border-radius: 999px;
  text-decoration: none;
  background: linear-gradient(90deg, #ff7a45, #ff4d2d);
  color: #fff;
}
@media (max-width: 720px) {
  .list li {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
