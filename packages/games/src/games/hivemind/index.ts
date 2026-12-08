/**
 * Hivemind, the "read the room" game (a Herd Mentality / family-feud cousin Doot
 * was missing). Each round everyone answers the same open prompt; you score by
 * giving the SAME answer as the most other players. It is a single-block
 * composition over the `hivemind` block, drawing a fresh set of prompts from a
 * large pool each play (`buildConfig`, seeded by the room code).
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { hivemindBlock } from '../../blocks/hivemind/block'
import { promptFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

/** Prompts with an obvious crowd answer to converge on. */
const PROMPT_POOL: string[] = [
  "Назовите предмет на кухне.",
  "Назовите один из цветов радуги.",
  "Назовите популярную начинку для пиццы.",
  "Назовите животное из зоопарка.",
  "Назовите день, которого многие опасаются.",
  "Назовите красный фрукт.",
  "Назовите то, что вы делаете каждое утро.",
  "Назовите известного супергероя.",
  "Назовите настольную игру.",
  "Назовите предмет, который сейчас может лежать у вас в кармане или сумке.",
  "Назовите время года.",
  "Назовите сеть быстрого питания.",
  "Назовите планету.",
  "Что берут с собой на пляж?",
  "Что едят на завтрак?",
  "Назовите часть тела из четырёх букв.",
  "Назовите вид транспорта.",
  "Назовите праздник.",
  "Назовите что-то холодное.",
  "Назовите музыкальный инструмент.",
  "Назовите вид спорта, в котором не нужен мяч.",
  "Назовите что-то жёлтое.",
  "Назовите страну на букву «К».",
  "Назовите популярный вкус мороженого.",
  "Что можно найти в офисе?",
  "Назовите вид обуви.",
  "Назовите известную достопримечательность.",
  "Какой погоды вы не хотите в отпуске?",
]

const ROUNDS_PER_GAME = 5

function deckFrom(prompts: string[]): RoundInstance[] {
  return prompts.map((prompt) => ({
    block: 'hivemind',
    content: { prompt, placeholder: '', maxLength: 40, timer: 30 },
  }))
}

/** The built-in pool as deck rows; a creator Prompt Deck overrides these. */
const DEFAULT_ROWS = PROMPT_POOL.map((prompt) => ({ prompt }))

export const hivemind = defineGame({
  manifest: {
    id: 'hivemind',
    name: 'На одной волне',
    version: '0.1.0',
    description: 'Попробуйте дать такой же ответ, как большинство игроков.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 2,
    flagship: true,
  },
  blocks: [hivemindBlock],
  defaultConfig: { title: 'На одной волне', rounds: deckFrom(PROMPT_POOL.slice(0, ROUNDS_PER_GAME)) },
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'prompt', fromRow: promptFromRow },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'На одной волне', rounds: deckFrom(seededShuffle(`hivemind:${seed}`)(rows).slice(0, n).map((r) => String(r.prompt))) }
  },
  roundOptions: { min: 3, max: 12, default: ROUNDS_PER_GAME, label: "Задания" },
})
