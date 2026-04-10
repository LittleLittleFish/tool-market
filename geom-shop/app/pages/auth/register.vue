<template>
  <div class="auth-page">
    <section class="auth-copy page-hero">
      <span class="page-kicker">Create Account</span>
      <h1>先拥有一个账号，再开始你的创作者购物路径。</h1>
      <p class="page-intro">注册后你会先以买家身份进入平台，后续可以申请成为卖家，或者继续作为普通用户完成浏览、购买与收货。</p>
      <div class="copy-stack">
        <article class="copy-card soft-panel">
          <strong>先买再卖</strong>
          <span>默认先用买家路径体验完整交易流程</span>
        </article>
        <article class="copy-card soft-panel">
          <strong>路径不跳脱</strong>
          <span>注册完成后直接进入首页和资源浏览区</span>
        </article>
      </div>
    </section>

    <section class="auth-card glass-card">
      <div class="auth-card-head">
        <span class="sticker">Join Geom Shop</span>
      </div>
      <form @submit.prevent="submit">
        <label>
          <span>邮箱</span>
          <input v-model="email" type="email" required autocomplete="username" placeholder="you@example.com">
        </label>
        <label>
          <span>密码（至少 6 位）</span>
          <input v-model="password" type="password" required autocomplete="new-password" minlength="6" placeholder="设置一个安全密码">
        </label>
        <button type="submit" :disabled="busy" class="submit-btn">{{ busy ? '注册中...' : '创建账号' }}</button>
      </form>
      <p v-if="err" class="err">{{ err }}</p>
      <p class="auth-alt">已有账号？<NuxtLink to="/auth/login">去登录</NuxtLink></p>
    </section>
  </div>
</template>

<script setup lang="ts">
const email = ref('')
const password = ref('')
const busy = ref(false)
const err = ref('')
const refreshMe = inject<() => Promise<void>>('refreshMe')

async function submit () {
  err.value = ''
  busy.value = true
  try {
    await $fetch('/api/auth/register', {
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
.auth-alt {
  margin: 1rem 0 0;
  color: var(--muted);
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
