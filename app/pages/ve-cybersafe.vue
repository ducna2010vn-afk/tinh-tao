<script setup lang="ts">
// Trang giới thiệu (landing) mở lại được từ logo, kể cả khi đã có hồ sơ: để xem thông tin, liên hệ, báo cáo lỗi.
const { state } = useStore()
</script>

<template>
  <Landing @start="navigateTo(state.profile ? '/' : '/chao')" />
</template>
