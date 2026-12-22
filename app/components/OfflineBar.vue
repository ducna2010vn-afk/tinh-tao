<script setup lang="ts">
const offline = useState('offline', () => false)
</script>

<template>
  <div v-if="offline" class="offbar" role="status"><Icon name="wifi" :size="18" /> Đang ngoại tuyến. Tiến độ của bạn vẫn còn, có mạng là học tiếp được.</div>
</template>

<style scoped>
.offbar { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 14px; background: var(--surface); color: var(--heading); font-weight: 800; font-size: calc(14px * var(--k)); }
</style>
