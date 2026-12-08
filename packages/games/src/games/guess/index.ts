/** Guess, a single-type game composing only the guess block. */
import { type RoundInstance, defineGame } from '@doot-games/sdk'
import { guessBlock } from '../../blocks/guess/block'

const rounds: RoundInstance[] = ['Round One', 'Round Two', 'Round Three'].map((subject) => ({
  block: 'guess',
  content: {
    subject,
    prompt: "Кто это?",
    image: '',
    timer: 20,
    options: [{ label: "Вариант А" }, { label: "Вариант Б" }, { label: "Вариант В" }, { label: "Вариант Г" }],
    correct: 0,
  },
}))

export const guess = defineGame({
  manifest: {
    id: 'guess',
    name: 'Угадай ответ',
    version: '0.2.0',
    description: 'Выберите правильный вариант и наберите больше баллов, чем остальные.',
    author: 'Doot',
    capabilities: ['timer', 'images'],
    minPlayers: 1,
  },
  blocks: [guessBlock],
  defaultConfig: { title: "Угадай ответ", rounds },
})
