<script setup lang="ts">
/** Renders a QR code (as a vector image) for a join link. */
import QRCode from 'qrcode'
import { ref, watchEffect } from 'vue'

const props = withDefaults(defineProps<{ value: string; size?: number }>(), { size: 160 })
const src = ref('')

watchEffect(async (onCleanup) => {
  let stale = false
  onCleanup(() => { stale = true })
  if (!props.value) {
    src.value = ''
    return
  }
  try {
    const svg = await QRCode.toString(props.value, { type: 'svg', margin: 4 })
    if (!stale) src.value = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  } catch {
    if (!stale) src.value = ''
  }
})
</script>

<template>
  <img
    v-if="src"
    :src="src"
    :width="size"
    :height="size"
    class="qr"
    alt="QR-код для входа в комнату"
  />
</template>

<style scoped>
.qr {
  border-radius: 12px;
  border: var(--bd) solid var(--line);
  background: #fff;
  padding: 6px;
}
</style>
