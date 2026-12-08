/**
 * Spectrum, the "read the room on a dial" game. Each round shows a debate with two
 * poles; everyone slides a dial to place it, and you score by landing near the
 * room's consensus. A single-block composition over the `spectrum` block, drawing a
 * fresh set of debates each play (seeded by the room).
 *
 * Deck-feedable: attach a deck with a `prompt` (and optional `left`/`right` poles)
 * and the host plays your debates instead of the built-in pool.
 *
 * NOTE: this is the crowd-consensus dial, not the clue-giver "Wavelength" (which
 * needs per-player views inside a derived round, an engine gap left for later).
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { spectrumBlock } from '../../blocks/spectrum/block'
import { spectrumFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Row {
  prompt: string
  left: string
  right: string
}

/** Built-in debates (party-safe, no brand names). A creator deck overrides these. */
const POOL: Row[] = [
  { prompt: "Ананас на пицце", left: "Гадость", right: "Объедение" },
  { prompt: "Хот-дог — это сэндвич", left: "Ни за что", right: "Конечно" },
  { prompt: "Сначала хлопья, потом молоко", left: "Неправильно", right: "Именно так" },
  { prompt: "Питомцы в постели", left: "Никогда", right: "Всегда" },
  { prompt: "Ответ на сообщение за минуту", left: "Слишком навязчиво", right: "Совершенно нормально" },
  { prompt: "Понедельники", left: "Ненавижу", right: "Обожаю" },
  { prompt: "Кинза", left: "На вкус как мыло", right: "Очень вкусно" },
  { prompt: "Работа из дома", left: "Одиноко", right: "Мечта" },
  { prompt: "Поход с палаткой", left: "Мучение", right: "Восторг" },
  { prompt: "Ответить всем на письмо в большой рассылке", left: "Непростительно", right: "Вполне нормально" },
  { prompt: "Носки с сандалиями", left: "Кошмар", right: "Удобно" },
  { prompt: "Острая еда", left: "Слишком остро", right: "Давайте ещё" },
  { prompt: "Реалити-шоу", left: "Мусор", right: "Сокровище" },
  { prompt: "Вечер караоке", left: "Кошмар", right: "Лучший вечер" },
  { prompt: "Сначала молоко, потом чай", left: "Бардак", right: "Всё правильно" },
  { prompt: "Обещания себе на Новый год", left: "Бессмысленно", right: "Стоит попробовать" },
]

const ROUNDS_PER_GAME = 6

function roundsFrom(rows: Row[]): RoundInstance[] {
  return rows.map((r) => ({
    block: 'spectrum',
    content: { prompt: r.prompt, leftLabel: r.left, rightLabel: r.right, timer: 30 },
  }))
}

/** The built-in pool as deck rows; a creator deck overrides these. */
const DEFAULT_ROWS = POOL.map((r) => ({ prompt: r.prompt, left: r.left, right: r.right }))

export const spectrum = defineGame({
  manifest: {
    id: 'spectrum',
    name: 'Шкала мнений',
    version: '0.1.0',
    description: 'Отметьте своё мнение на шкале. Чем ближе вы к общему выбору, тем больше баллов.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 2,
    flagship: true,
  },
  blocks: [spectrumBlock],
  defaultConfig: { title: 'Шкала мнений', rounds: roundsFrom(POOL.slice(0, 5)) },
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'generic', fromRow: spectrumFromRow },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    const picked = seededShuffle(`spectrum:${seed}`)(rows)
      .slice(0, n)
      .map((r) => ({ prompt: String(r.prompt), left: String(r.left ?? 'Disagree'), right: String(r.right ?? 'Agree') }))
    return { title: 'Шкала мнений', rounds: roundsFrom(picked) }
  },
  roundOptions: { min: 3, max: 12, default: ROUNDS_PER_GAME, label: 'Debates' },
})
