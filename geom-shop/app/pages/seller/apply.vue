<template>
  <div>
    <h1>卖家入驻</h1>
    <p>提交后需管理员审核。请确保你有权出售相关内容。</p>

    <div v-if="status === 'approved'" class="state-card success">
      <h2>已通过审核</h2>
      <p>当前账号已具备卖家身份，可以直接进入卖家中心。</p>
      <NuxtLink to="/seller">进入卖家中心</NuxtLink>
    </div>

    <div v-else-if="status === 'pending'" class="state-card">
      <h2>审核中</h2>
      <p>你的卖家申请正在审核，审核通过后会自动显示卖家入口。</p>
    </div>

    <div v-else-if="status === 'rejected'" class="state-card danger">
      <h2>审核未通过</h2>
      <p>可修改展示名称后重新提交申请。</p>
    </div>

    <form v-if="status !== 'approved' && status !== 'pending'" @submit.prevent="submit">
      <label>展示名称 <input v-model="displayName" required></label>
      <button type="submit" :disabled="busy">提交</button>
    </form>
    <p v-if="msg" class="msg">{{ msg }}</p>
  </div>
</template>

<script setup lang="ts">
import { getFetchErrorMessage } from '../../utils/fetch-error'

const displayName = ref('我的店铺')
const busy = ref(false)
const msg = ref('')
const status = ref<'approved' | 'pending' | 'rejected' | 'none'>('none')

async function loadStatus () {
  try {
    const data = await $fetch<{ sellerStatus?: 'approved' | 'pending' | 'rejected' | 'none' }>('/api/seller/status')
    status.value = data.sellerStatus ?? 'none'
  }
  catch {
    status.value = 'none'
  }
}

onMounted(() => {
  loadStatus()
  window.addEventListener('focus', loadStatus)
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', loadStatus)
})

async function submit () {
  busy.value = true
  msg.value = ''
  try {
    const r = await $fetch<{ status: string }>('/api/seller/apply', {
      method: 'POST',
      body: { displayName: displayName.value },
    })
    msg.value = `状态：${r.status}`
    await loadStatus()
  }
 catch (e: unknown) {
    msg.value = getFetchErrorMessage(e, '需先登录')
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
  max-width: 24rem;
}
label {
  display: flex;
  flex-direction: column;
}
.state-card {
  margin: 1rem 0;
  padding: 1rem;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  background: #fff;
}
.success {
  background: #f6fff7;
  border-color: #cfe7cf;
}
.danger {
  background: #fff7f7;
  border-color: #f0c9c9;
}
.msg {
  margin-top: 1rem;
}
</style>
