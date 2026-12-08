<script setup lang="ts">
import { gameBackgrounds, isGameBackgroundUrl } from '../../shared/gameBackground'

const model = defineModel<string>()
const custom = ref(gameBackgrounds.some(({ url }) => url === model.value) ? '' : model.value ?? '')
const error = ref('')

function choose(url?: string) {
  model.value = url
  custom.value = ''
  error.value = ''
}

function setCustom(value: string) {
  custom.value = value
  const url = value.trim()
  if (!url) {
    if (!gameBackgrounds.some((preset) => preset.url === model.value)) model.value = undefined
    error.value = ''
  } else if (isGameBackgroundUrl(url)) {
    model.value = url
    error.value = ''
  } else {
    error.value = 'Введите полную ссылку на изображение (http:// или https://).'
  }
}
</script>

<template>
  <div class="background-picker">
    <div class="background-grid" role="group" aria-label="Готовые фоны">
      <button
        v-for="preset in gameBackgrounds"
        :key="preset.url"
        type="button"
        :aria-pressed="model === preset.url"
        @click="choose(preset.url)"
      >
        <img :src="preset.url" alt="" loading="lazy" />
        {{ preset.label }}
      </button>
    </div>
    <ImageField label="Свой фон" :model-value="custom" @update:model-value="setCustom" />
    <p v-if="error" role="status">{{ error }}</p>
    <button v-if="model || custom" type="button" class="btn btn-ghost" @click="choose()">Убрать фон</button>
  </div>
</template>

<style scoped>
.background-picker, .background-grid {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.background-picker {
  padding: 8px;
}
.background-grid {
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
}
.background-grid button {
  overflow: hidden;
  padding: 4px;
  border: 2px solid var(--line-soft);
  border-radius: 9px;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.background-grid button[aria-pressed='true'] {
  border-color: var(--primary);
  font-weight: 800;
}
.background-grid img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 5px;
}
</style>