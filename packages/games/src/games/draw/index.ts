/** Draw, sketch the prompt; everyone's drawings fill the screen. Single-block. */
import { type RoundInstance, defineGame } from '@doot-games/sdk'
import { drawBlock } from '../../blocks/draw/block'

const rounds: RoundInstance[] = [
  { block: 'draw', content: { prompt: "Нарисуйте загаданное слово: АНАНАС", image: '', timer: 60, aspect: 0.7 } },
  { block: 'draw', content: { prompt: "Ваш питомец в роли супергероя", image: '', timer: 90, aspect: 0.7 } },
  { block: 'draw', content: { prompt: "Самая неудачная татуировка", image: '', timer: 60, aspect: 0.7 } },
]

export const draw = defineGame({
  manifest: {
    id: 'draw',
    name: 'Нарисуй',
    version: '0.1.0',
    description: 'Рисуйте на телефоне. Работы появятся на общем экране.',
    author: 'Doot',
    capabilities: ['timer', 'drawing'],
    minPlayers: 1,
  },
  blocks: [drawBlock],
  defaultConfig: { title: "Нарисуй", rounds },
})
