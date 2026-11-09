<script setup lang="ts">
// Khung điện thoại giả lập cho một tin nhắn (SMS / Zalo / thông báo ứng dụng).
const props = defineProps<{ channel?: string; sender?: string }>()
// Khuôn sinh ngẫu nhiên có mã kênh (sms/zalo/app); câu trong bộ đề chỉ có mô tả kênh, nên dùng mô tả làm tên.
const KNOWN: Record<string, string> = { sms: 'Tin nhắn', zalo: 'Zalo', app: 'Thông báo ứng dụng' }
const label = computed(() => KNOWN[props.channel ?? ''] ?? (props.sender ? props.channel : 'Tin nhắn'))
const name = computed(() => props.sender || props.channel || 'Người gửi')
const zalo = computed(() => /zalo/i.test(props.channel ?? ''))
const initial = computed(() => name.value.replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?')
const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <div class="phone" :class="{ zalo }">
    <div class="top">
      <span class="avatar">{{ initial }}</span>
      <div class="who">
        <b>{{ name }}</b>
        <small>{{ label }}</small>
      </div>
    </div>
    <div class="thread">
      <div class="bubble"><slot /></div>
      <small class="time">{{ time }}</small>
    </div>
  </div>
</template>

<style scoped>
.phone { border: 2px solid var(--border); border-radius: 20px; overflow: hidden; background: var(--surface); }
.top { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: var(--bg); border-bottom: 2px solid var(--border); }
.zalo .top { background: #0068ff; color: #fff; border-color: #0068ff; }
.zalo .top small { color: #d6e6ff; }
.avatar { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--faint); color: #fff; font-weight: 900; }
.zalo .avatar { background: #fff; color: #0068ff; }
.who { display: flex; flex-direction: column; min-width: 0; line-height: 1.2; }
.who b { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 800; }
.who small { color: var(--muted); font-size: 13px; }
.thread { padding: 14px; display: flex; flex-direction: column; gap: 4px; }
.bubble { background: var(--bg); border: 2px solid var(--border); border-radius: 4px 18px 18px 18px; padding: 12px 14px; font-weight: 600; white-space: pre-line; overflow-wrap: anywhere; }
.time { color: var(--faint); font-size: 12px; padding-left: 4px; }
</style>
