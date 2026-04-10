<template>
  <div>
    <h1>登录</h1>
    <p v-if="loggedOut" class="ok">你已退出登录。</p>
    <form @submit.prevent="submit">
      <label>邮箱 <input v-model="email" type="email" required autocomplete="username"></label>
      <label>密码 <input v-model="password" type="password" required autocomplete="current-password"></label>
      <button type="submit" :disabled="busy">登录</button>
    </form>
    <p v-if="err" class="err">{{ err }}</p>
    <p><NuxtLink to="/auth/register">注册</NuxtLink></p>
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
form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 22rem;
}
label {
  display: flex;
  flex-direction: column;
  font-size: 0.9rem;
  gap: 0.25rem;
}
.err {
  color: #b00020;
}
.ok {
  color: #0a6a2a;
}
</style>
