/** Poll (Pulse), opinion questions with no right answer, composing the poll block. */
import { type RoundInstance, defineGame } from '@doot-games/sdk'
import { pollBlock } from '../../blocks/poll/block'

const rounds: RoundInstance[] = [
  {
    block: 'poll',
    content: {
      prompt: "Ананас на пицце?",
      image: '',
      timer: null,
      options: [{ label: "Конечно" }, { label: "Никогда" }, { label: "Иногда" }],
    },
  },
  {
    block: 'poll',
    content: {
      prompt: "Как лучше провести выходной?",
      image: '',
      timer: null,
      options: [{ label: "Погулять" }, { label: "Поиграть" }, { label: "Выспаться" }, { label: "Почитать" }],
    },
  },
  {
    block: 'poll',
    content: {
      prompt: "Для отступов в коде: табуляция или пробелы?",
      image: '',
      timer: 20,
      options: [{ label: "Табуляция" }, { label: "Пробелы" }],
    },
  },
]

export const poll = defineGame({
  manifest: {
    id: 'poll',
    name: 'Опрос',
    version: '0.1.0',
    description: 'Выберите свой вариант и сразу увидите, как проголосовали остальные.',
    author: 'Doot',
    capabilities: ['untimed'],
    minPlayers: 1,
  },
  blocks: [pollBlock],
  defaultConfig: { title: "Опрос", rounds },
})
