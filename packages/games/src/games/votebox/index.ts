/**
 * VoteBox, the composite, now genuinely built from blocks: alternating Guess
 * and Rate rounds. It composes the guess and rate blocks; it does not own any
 * views or scoring of its own.
 */
import { defineGame } from '@doot-games/sdk'
import { guessBlock } from '../../blocks/guess/block'
import { rateBlock } from '../../blocks/rate/block'
import type { RoundInstance } from '@doot-games/sdk'

const categories = [
  { id: 'art', label: "Стиль рисунка" },
  { id: 'pose', label: "Поза" },
  { id: 'pref', label: "Личное впечатление" },
]

function deck(): RoundInstance[] {
  const rounds: RoundInstance[] = []
  for (const subject of ['Character One', 'Character Two', 'Character Three']) {
    rounds.push({
      block: 'guess',
      content: {
        subject,
        prompt: "Кто это?",
        image: '',
        timer: 20,
        options: [{ label: "Вариант А" }, { label: "Вариант Б" }, { label: "Вариант В" }, { label: "Вариант Г" }],
        correct: 0,
      },
    })
    rounds.push({
      block: 'rate',
      content: {
        subject,
        prompt: `Rate ${subject}`,
        image: '',
        timer: null,
        categories,
        scale: { kind: 'numeric', min: 1, max: 10, step: 1 },
      },
    })
  }
  return rounds
}

export const voteBox = defineGame({
  manifest: {
    id: 'votebox',
    name: 'Угадай и оцени',
    version: '0.2.0',
    description: 'Сначала угадайте правильный вариант, затем оцените ответы.',
    author: 'Doot',
    capabilities: ['timer', 'images'],
    minPlayers: 1,
  },
  blocks: [guessBlock, rateBlock],
  defaultConfig: { title: "Угадай и оцени героя", rounds: deck() },
})
