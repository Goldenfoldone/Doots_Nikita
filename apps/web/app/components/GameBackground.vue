<script setup lang="ts">
import { isGameBackgroundUrl } from '../../shared/gameBackground'

const props = defineProps<{ image?: string; preview?: boolean }>()
const image = computed(() => isGameBackgroundUrl(props.image) ? props.image : undefined)
</script>

<template>
  <div :class="{ 'game-backdrop': image, 'game-backdrop--preview': image && preview, 'game-backdrop--plain': !image }">
    <img v-if="image" :src="image" class="game-backdrop-image" alt="" aria-hidden="true" />
    <slot />
  </div>
</template>

<style scoped>
.game-backdrop--plain {
  display: contents;
}
.game-backdrop {
  position: relative;
  isolation: isolate;
  min-height: 100dvh;
}
.game-backdrop--preview {
  display: flex;
  flex: 1;
  min-height: 0;
}
.game-backdrop--preview > :slotted(*) {
  flex: 1;
}
.game-backdrop-image,
.game-backdrop::before {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.game-backdrop-image {
  z-index: -2;
  object-fit: cover;
}
@media (max-aspect-ratio: 1/1) {
  .game-backdrop-image {
    object-position: 14% center;
  }
}
.game-backdrop::before {
  z-index: -1;
  content: '';
  background: radial-gradient(ellipse at center, var(--surface), color-mix(in srgb, var(--surface) 36%, transparent) 82%);
}
.game-backdrop :deep(.phone-body) {
  background: color-mix(in srgb, var(--surface) 86%, transparent);
}
</style>