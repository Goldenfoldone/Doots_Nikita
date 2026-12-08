<script setup lang="ts">
import { SchemaForm, type StageCue, createStageSfx, stageCueNames } from '@doot-games/ui'
import { computed, onBeforeUnmount } from 'vue'
import { correctOptions } from './answers'
import { type GuessContent, guessContentSchema } from './block'

const props = defineProps<{ modelValue: GuessContent }>()
const emit = defineEmits<{ 'update:modelValue': [content: GuessContent] }>()
const indexes = computed(() => correctOptions(props.modelValue))

const preview = createStageSfx()
onBeforeUnmount(() => preview.dispose())

const soundFields = [
  { key: 'reveal', label: 'Раскрытие ответа · экран ведущего', fallback: 'reveal' },
  { key: 'correct', label: 'Правильный ответ · телефон игрока', fallback: 'silent' },
  { key: 'wrong', label: 'Неправильный ответ · телефон игрока', fallback: 'silent' },
] as const
type SoundField = (typeof soundFields)[number]['key']
const soundLabels: Record<StageCue, string> = {
  silent: 'Без звука',
  reveal: 'Короткий джингл',
  chime: 'Двойной звонок',
  buzzer: 'Нисходящий сигнал',
  pop: 'Щелчок',
  fanfare: 'Фанфары',
}

function updateSound(key: SoundField, value: string) {
  const cue = stageCueNames.find((name) => name === value)
  emit('update:modelValue', {
    ...props.modelValue,
    sounds: { ...props.modelValue.sounds, [key]: cue },
  })
}

async function previewSound(cue: StageCue) {
  await preview.arm()
  preview.playCue(cue)
}

function setCorrect(content: GuessContent, selected: number[]) {
  const sorted = [...new Set(selected)].sort((a, b) => a - b)
  const { correctChoices, multiple, ...rest } = content
  emit('update:modelValue', {
    ...rest,
    correct: sorted[0] ?? 0,
    ...(sorted.length > 1 ? { correctChoices: sorted } : {}),
  })
}

function toggle(index: number) {
  setCorrect(props.modelValue, indexes.value.includes(index)
    ? indexes.value.filter((option) => option !== index)
    : [...indexes.value, index])
}

function update(fields: Record<string, unknown>) {
  const content = fields as GuessContent
  const previous = props.modelValue.options
  const next = content.options
  if (previous === next) {
    emit('update:modelValue', content)
    return
  }
  const retained = indexes.value.flatMap((index) => {
    const moved = next.indexOf(previous[index]!)
    if (moved >= 0) return [moved]
    // Editing a field replaces one option in place; removing an option shortens the list.
    return next.length === previous.length && index < next.length ? [index] : []
  })
  setCorrect(content, retained)
}
</script>

<template>
  <SchemaForm
    :schema="guessContentSchema"
    :model-value="modelValue"
    :hide="['correct', 'correctChoices', 'multiple', 'sounds']"
    @update:model-value="update"
  />
  <fieldset class="correct-options">
    <legend>Правильные варианты</legend>
    <label v-for="(option, index) in modelValue.options" :key="index">
      <input
        type="checkbox"
        :checked="indexes.includes(index)"
        :disabled="indexes.length === 1 && indexes.includes(index)"
        @change="toggle(index)"
      />
      {{ option.label || `Вариант ${index + 1}` }}
    </label>
  </fieldset>
  <fieldset class="correct-options question-sounds">
    <legend>Звуки вопроса</legend>
    <div v-for="field in soundFields" :key="field.key" class="sound-row">
      <label>
        {{ field.label }}
        <select
          :value="modelValue.sounds?.[field.key] ?? ''"
          @change="updateSound(field.key, ($event.target as HTMLSelectElement).value)"
        >
          <option value="">По умолчанию ({{ soundLabels[field.fallback] }})</option>
          <option v-for="cue in stageCueNames" :key="cue" :value="cue">{{ soundLabels[cue] }}</option>
        </select>
      </label>
      <button
        type="button"
        class="btn btn-ghost"
        :disabled="(modelValue.sounds?.[field.key] ?? field.fallback) === 'silent'"
        :aria-label="`Прослушать: ${field.label}`"
        @click="previewSound(modelValue.sounds?.[field.key] ?? field.fallback)"
      >Прослушать</button>
    </div>
  </fieldset>
</template>

<style scoped>
.sound-row {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 8px;
}
.question-sounds .sound-row label {
  display: grid;
  flex: 1 1 210px;
}
.sound-row select {
  max-width: 100%;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 8px;
}
.correct-options {
  display: grid;
  gap: 8px;
  margin-top: 16px;
  border: 1px solid var(--line-soft);
  border-radius: var(--radius);
}
.correct-options label {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
