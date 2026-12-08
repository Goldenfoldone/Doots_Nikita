/** Rank, order items and see the room's consensus, composing the rank block. */
import { type RoundInstance, defineGame } from '@doot-games/sdk'
import { rankBlock } from '../../blocks/rank/block'

const rounds: RoundInstance[] = [
  {
    block: 'rank',
    content: {
      prompt: "Расставьте закуски от самой вкусной до самой невкусной",
      image: '',
      timer: null,
      items: [
        { id: 'chips', label: "Чипсы", image: '' },
        { id: 'popcorn', label: "Попкорн", image: '' },
        { id: 'pretzels', label: "Крендельки", image: '' },
        { id: 'nuts', label: "Орехи", image: '' },
        { id: 'candy', label: "Конфеты", image: '' },
      ],
    },
  },
  {
    block: 'rank',
    content: {
      prompt: "Расставьте времена года по предпочтению",
      image: '',
      timer: null,
      items: [
        { id: 'spring', label: "Весна", image: '' },
        { id: 'summer', label: "Лето", image: '' },
        { id: 'fall', label: "Осень", image: '' },
        { id: 'winter', label: "Зима", image: '' },
      ],
    },
  },
]

export const rank = defineGame({
  manifest: {
    id: 'rank',
    name: 'Рейтинг',
    version: '0.1.0',
    description: 'Расставьте варианты по порядку. Из ответов сложится общий рейтинг.',
    author: 'Doot',
    capabilities: ['untimed'],
    minPlayers: 1,
  },
  blocks: [rankBlock],
  defaultConfig: { title: "Рейтинг", rounds },
})
