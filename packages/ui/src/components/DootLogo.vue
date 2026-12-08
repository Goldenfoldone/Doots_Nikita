<script setup lang="ts">
/** The Doots play mark and wordmark. */
withDefaults(defineProps<{ size?: number; word?: boolean }>(), { size: 42, word: true })
</script>

<template>
  <span class="dlogo">
    <span class="mark" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M8 5a1.5 1.5 0 0 1 2.3-1.3l9 6.9a1.7 1.7 0 0 1 0 2.8l-9 6.9A1.5 1.5 0 0 1 8 19z" fill="#fff" />
      </svg>
    </span>
    <span v-if="word" class="word">Doots</span>
    <span v-else class="sr-only">Doots</span>
  </span>
</template>

<style scoped>
.dlogo {
  display: inline-flex;
  align-items: center;
  gap: 11px;
}
.mark {
  border-radius: 13px;
  background: var(--primary);
  border: var(--bd) solid var(--line);
  box-shadow: var(--shadow-sm), var(--glow) color-mix(in srgb, var(--primary) 50%, transparent);
  display: grid;
  place-items: center;
  transform: rotate(-5deg);
}
.mark svg {
  width: 60%;
  height: 60%;
}
.word {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 30px;
  letter-spacing: -0.03em;
  color: var(--ink);
}
</style>
