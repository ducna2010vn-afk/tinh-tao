<template><i class="rays" aria-hidden="true" /></template>

<style scoped>
/* Tia sáng phẳng quay chậm sau vật thưởng */
.rays { position: absolute; left: 50%; top: 50%; width: max(170vw, 170vh); aspect-ratio: 1; translate: -50% -50%; z-index: -1; pointer-events: none; border-radius: 50%; background: repeating-conic-gradient(rgba(255, 255, 255, 0.075) 0 12deg, transparent 12deg 24deg); animation: spin 60s linear infinite; }
@keyframes spin { to { rotate: 360deg; } }
</style>
