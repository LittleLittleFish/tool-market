<template>
  <div>
    <h1>卖家审核</h1>
    <p v-if="err">{{ err }}</p>
    <table v-else-if="rows.length" class="tbl">
      <thead>
        <tr>
          <th>用户</th>
          <th>邮箱</th>
          <th>状态</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in rows" :key="s.id as number">
          <td>{{ s.display_name }}</td>
          <td>{{ s.email }}</td>
          <td>{{ statusText(s.status) }}</td>
          <td>
            <button v-if="s.status === 'pending'" type="button" @click="approve(s.user_id as number)">通过</button>
            <button v-if="s.status === 'pending'" type="button" class="danger" @click="reject(s.user_id as number)">驳回</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
const err = ref('')
const rows = ref<Array<Record<string, unknown>>>([])

async function load () {
  try {
    const r = await $fetch<{ sellers: typeof rows.value }>('/api/admin/sellers')
    rows.value = r.sellers
  }
 catch (e: unknown) {
    err.value = e instanceof Error ? e.message : '需要管理员'
  }
}

onMounted(load)

async function approve (userId: number) {
  await $fetch(`/api/admin/sellers/${userId}/approve`, { method: 'POST' })
  await load()
}

async function reject (userId: number) {
  await $fetch(`/api/admin/sellers/${userId}/reject`, { method: 'POST' })
  await load()
}

function statusText (status: unknown) {
  if (status === 'approved') {
    return '已通过'
  }
  if (status === 'rejected') {
    return '已驳回'
  }
  return '待审核'
}
</script>

<style scoped>
.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.tbl th, .tbl td {
  border-bottom: 1px solid #eee;
  padding: 0.5rem;
  text-align: left;
}
.danger {
  margin-left: 0.5rem;
}
</style>
