<script setup lang="ts">
const offline = useState('offline', () => false)
</script>

<template>
  <!-- v-show: hình phải tải sẵn từ lúc còn mạng -->
  <div class="offwrap" role="status"><p v-show="offline" class="offbar"><Art name="matmang" :size="44" /><span><b>Đang ngoại tuyến.</b> Tiến độ của bạn vẫn còn, có mạng là học tiếp được.</span></p></div>
</template>

<style scoped>
.offbar { display: flex; align-items: center; gap: 12px; margin: 2px 12px 12px; padding: 10px 16px 10px 12px; border-radius: 22px; background: var(--card); box-shadow: var(--float); color: var(--text); font-weight: 500; font-size: calc(16px * var(--k)); line-height: 1.4; }
.offbar b { color: var(--heading); font-weight: 800; }
</style>
