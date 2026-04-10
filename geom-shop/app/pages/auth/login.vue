<template>
  <div class="auth-page">
    <section class="auth-copy page-hero">
      <span class="page-kicker">Welcome Back</span>
      <h1>回到你的创作者工作台。</h1>
      <p class="page-intro">登录后，你可以继续购买资源、管理订单、查看权益，或者切换到卖家与后台视角。</p>
      <div class="copy-stack">
        <article class="copy-card soft-panel">
          <strong>买家入口</strong>
          <span>继续查看已购资源与交付内容</span>
        </article>
        <article class="copy-card soft-panel">
          <strong>卖家入口</strong>
          <span>进入发布、订单与收入管理视图</span>
        </article>
      </div>
      <p class="demo-tip">演示管理员：<code>admin@demo.local</code> / <code>demo123</code></p>
    </section>

    <section class="auth-card glass-card">
      <div class="auth-card-head">
        <span class="sticker">Sign In</span>
        <p v-if="loggedOut" class="ok">你已退出登录。</p>
      </div>
      <form @submit.prevent="submit">
        <label>
          <span>邮箱</span>
          <input v-model="email" type="email" required autocomplete="username" placeholder="you@example.com">
        </label>
        <label>
          <span>密码</span>
          <input v-model="password" type="password" required autocomplete="current-password" placeholder="输入你的登录密码">
        </label>
        <button type="submit" :disabled="busy" class="submit-btn">{{ busy ? '登录中...' : '登录' }}</button>
      </form>
      <p v-if="err" class="err">{{ err }}</p>
      <p class="auth-alt">还没有账号？<NuxtLink to="/auth/register">去注册</NuxtLink></p>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const email = ref('')
const password = ref('')
const busy = ref(false)
const err = ref('')
const loggedOut = computed(() => route.query.loggedOut === '1')

const refreshMe = inject<() => Promise<void>>('refreshMe')

async function submit () {
  err.value = ''
  busy.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    await refreshMe?.()
    await navigateTo('/')
  }
 catch (e: unknown) {
    err.value = e instanceof Error ? e.message : '失败'
  }
 finally {
    busy.value = false
  }
}
</script>

<style scoped>
.auth-page {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(21rem, 26rem);
  gap: 1.2rem;
  align-items: start;
}
.auth-copy {
  min-height: 100%;
}
.copy-stack {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 1.2rem;
}
.copy-card {
  padding: 1rem 1.05rem;
}
.copy-card strong,
.copy-card span {
  display: block;
}
.copy-card span {
  margin-top: 0.35rem;
  color: var(--muted);
  font-size: 0.92rem;
}
.demo-tip {
  margin-top: 1rem;
  color: var(--muted);
  font-size: 0.9rem;
}
.auth-card {
  padding: 1.35rem;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 241, 255, 0.88));
}
.auth-card-head {
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
  align-items: center;
  margin-bottom: 1rem;
}
form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
label {
  display: flex;
  flex-direction: column;
  font-size: 0.9rem;
  gap: 0.4rem;
  color: var(--muted);
}
label span {
  font-weight: 700;
  color: var(--text);
}
.submit-btn {
  min-height: 3.2rem;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #6f5cf2, #4f8cff);
  color: #fff;
  font-weight: 800;
  box-shadow: 0 16px 28px rgba(90, 104, 240, 0.24);
}
.err {
  margin: 0.9rem 0 0;
  color: var(--danger);
}
.ok {
  margin: 0;
  color: #237b56;
}
.auth-alt {
  margin: 1rem 0 0;
  color: var(--muted);
}
code {
  background: rgba(109, 86, 201, 0.08);
  padding: 0.12rem 0.35rem;
  border-radius: 8px;
}
@media (max-width: 900px) {
  .auth-page {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 720px) {
  .copy-stack {
    grid-template-columns: 1fr;
  }
}
</style>
