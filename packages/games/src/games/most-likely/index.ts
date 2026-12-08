/**
 * Most Likely To, the roster game: each round the room votes a PLAYER from the
 * lobby for a "most likely to..." prompt, and the reveal shows the room's pick.
 * Single-block composition over the `mostlikely` block; each play draws a fresh
 * set of prompts from a pool (`buildConfig`, seeded by the room code).
 *
 * The prompts ship deliberately mild (party-safe). The host sets the tone.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { mostLikelyBlock } from '../../blocks/mostlikely/block'
import { promptFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

const PROMPT_POOL: string[] = [
  "Кто скорее всего прославится?",
  "Кто переживёт зомби-апокалипсис?",
  "Кто забудет, где припарковался?",
  "Кто запустит свой подкаст?",
  "Кто выиграет в реалити-шоу?",
  "Кто принесёт угощение для всех?",
  "Кто заблудится по дороге домой?",
  "Кто заведёт десять питомцев?",
  "Кто станет миллионером?",
  "Кто рассмеётся в самый неподходящий момент?",
  "Кто сумеет уговорить инспектора обойтись предупреждением?",
  "Кто уснёт на вечеринке?",
  "Кто пойдёт в политику?",
  "У кого обнаружится тайный талант?",
  "Кто ответит на сообщение через три дня?",
  "Кто спланирует всю поездку?",
  "Кто подружится с незнакомцем за пять минут?",
  "Кто знает какой-нибудь случайный факт о чём угодно?",
  "Кто выживет на необитаемом острове?",
  "Кто случайно станет мемом?",
  "Кто победит в танцевальном батле?",
  "Кто забудет о собственном дне рождения?",
  "Кто однажды выступит с популярной лекцией?",
  "Кто расплачется от счастья на свадьбе?",
  "Кто сделает татуировку на спор?",
  "Кто даст имя своей машине?",
]

const ROUNDS_PER_GAME = 5

function deckFrom(prompts: string[]): RoundInstance[] {
  return prompts.map((prompt) => ({ block: 'mostlikely', content: { prompt, timer: 20 } }))
}

/** The built-in pool as deck rows; a creator Prompt Deck overrides these. */
const DEFAULT_ROWS = PROMPT_POOL.map((prompt) => ({ prompt }))

export const mostLikely = defineGame({
  manifest: {
    id: 'most-likely',
    name: 'Кто скорее всего…',
    version: '0.1.0',
    description: 'Выберите игрока, которому больше всего подходит описание.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [mostLikelyBlock],
  defaultConfig: { title: 'Кто скорее всего…', rounds: deckFrom(PROMPT_POOL.slice(0, ROUNDS_PER_GAME)) },
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'prompt', fromRow: promptFromRow },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Кто скорее всего…', rounds: deckFrom(seededShuffle(`mostlikely:${seed}`)(rows).slice(0, n).map((r) => String(r.prompt))) }
  },
  roundOptions: { min: 3, max: 12, default: ROUNDS_PER_GAME, label: "Задания" },
})
