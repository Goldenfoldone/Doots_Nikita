/**
 * Would You Rather, the classic forced-choice party game. Each round poses a
 * dilemma with two options; the room picks one and the big screen shows how it
 * split. No right answer, it's about the debate. A single-block composition over
 * the `poll` block, drawing a fresh set of dilemmas from a large pool each play.
 *
 * Deck-feedable: attach a deck with two choice columns (e.g. `a`/`b`) and the host
 * plays your dilemmas instead of the built-in pool.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { pollBlock } from '../../blocks/poll/block'
import { binaryFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Row {
  a: string
  b: string
}

/** Built-in dilemmas (party-safe, no em dashes). A creator deck overrides these. */
const POOL: Row[] = [
  { a: "Уметь летать", b: "Становиться невидимым" },
  { a: "Есть пиццу без ограничений", b: "Есть тако без ограничений" },
  { a: "Всегда опаздывать на 10 минут", b: "Всегда приходить на 20 минут раньше" },
  { a: "Жить без музыки", b: "Жить без фильмов" },
  { a: "Сразиться с одной уткой размером с лошадь", b: "Сразиться с сотней лошадей размером с утку" },
  { a: "Читать мысли", b: "Видеть будущее" },
  { a: "Больше не пользоваться сенсорным экраном", b: "Больше не пользоваться клавиатурой" },
  { a: "Иметь кнопку перемотки жизни назад", b: "Иметь кнопку паузы" },
  { a: "Всегда знать, когда вам врут", b: "Всегда оставаться незамеченным, когда врёте" },
  { a: "Стать известным певцом", b: "Стать известным актёром" },
  { a: "Жить у моря", b: "Жить в горах" },
  { a: "Навсегда отказаться от кофе", b: "Навсегда отказаться от десертов" },
  { a: "Всю жизнь путешествовать бесплатно", b: "Всю жизнь есть бесплатно" },
  { a: "Быть самым смешным в компании", b: "Быть самым умным в компании" },
  { a: "Говорить на всех языках", b: "Играть на всех инструментах" },
  { a: "Говорить только шёпотом", b: "Говорить только криком" },
  { a: "Не чувствовать запахов", b: "Не чувствовать вкуса" },
  { a: "Выиграть в лотерею", b: "Найти работу мечты" },
  { a: "Отправиться в прошлое", b: "Отправиться в будущее" },
  { a: "Завести домашнего дракона", b: "Завести домашнего единорога" },
  { a: "Больше никогда не стоять в очередях", b: "Больше никогда не попадать в пробки" },
  { a: "Разговаривать с животными", b: "Говорить на любом человеческом языке" },
]

const ROUNDS_PER_GAME = 7

function roundsFrom(rows: Row[]): RoundInstance[] {
  return rows.map((r) => ({
    block: 'poll',
    content: {
      prompt: 'Would you rather...',
      image: '',
      timer: 20,
      options: [{ label: r.a }, { label: r.b }],
    },
  }))
}

/** The built-in pool as deck rows; a creator deck overrides these. */
const DEFAULT_ROWS = POOL.map((r) => ({ a: r.a, b: r.b }))

export const wouldYouRather = defineGame({
  manifest: {
    id: 'would-you-rather',
    name: 'Что бы вы выбрали?',
    version: '0.1.0',
    description: 'Выберите одну из двух возможностей и сравните свой ответ с выбором остальных.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 2,
    flagship: true,
  },
  blocks: [pollBlock],
  defaultConfig: { title: 'Что бы вы выбрали?', rounds: roundsFrom(POOL.slice(0, 5)) },
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'generic', fromRow: binaryFromRow },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    const picked = seededShuffle(`would-you-rather:${seed}`)(rows)
      .slice(0, n)
      .map((r) => ({ a: String(r.a), b: String(r.b) }))
    return { title: 'Что бы вы выбрали?', rounds: roundsFrom(picked) }
  },
  roundOptions: { min: 3, max: 15, default: ROUNDS_PER_GAME, label: 'Dilemmas' },
})
