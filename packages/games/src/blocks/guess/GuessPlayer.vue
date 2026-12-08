<script setup lang="ts">
import { computed } from 'vue'
import { isMultipleGuess, selectedOptions } from './answers'
import { OptionGrid } from '@doot-games/ui'
import type { GuessContent, GuessInput } from './block'

const props = defineProps<{ content: GuessContent; modelValue: GuessInput; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: GuessInput] }>()
const selected = computed(() => selectedOptions(props.modelValue))

function select(index: number) {
  if (props.disabled) return
  if (!isMultipleGuess(props.content)) {
    emit('update:modelValue', { choice: index })
    return
  }
  const choices = selected.value.includes(index)
    ? selected.value.filter((choice) => choice !== index)
    : [...selected.value, index]
  emit('update:modelValue', { choice: null, choices })
}
</script>

<template>
  <div class="guess-player">
    <OptionGrid
      :options="content.options"
      :selected="selected"
      :disabled="disabled"
      :show-letters="content.showLetters !== false"
      @select="select"
    />
  </div>
</template>
