<template>
  <div>
    <h1>平台流水</h1>
    <p v-if="err">{{ err }}</p>
    <pre v-else class="pre">{{ text }}</pre>
  </div>
</template>

<script setup lang="ts">
const err = ref('')
const text = ref('')

onMounted(async () => {
  try {
    const r = await $fetch<{ ledger: unknown[] }>('/api/admin/ledger')
    text.value = JSON.stringify(r.ledger, null, 2)
  }
 catch (e: unknown) {
    err.value = e instanceof Error ? e.message : '需要管理员'
  }
})
</script>

<style scoped>
.pre {
  font-size: 0.75rem;
  overflow: auto;
  background: #fff;
  padding: 1rem;
  border: 1px solid #e5e5e5;
}
</style>
