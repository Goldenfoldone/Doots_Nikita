/**
 * Ballpark, numeric "closest guess wins" trivia. Single-block composition over the
 * `ballpark` block: each round poses a number question (the answer withheld until
 * the needle reveal). Each play draws a fresh set from a pool (`buildConfig`,
 * seeded by the room code). Facts are deliberately the kind nobody knows exactly,
 * so guessing in the ballpark is the whole point.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { ballparkBlock } from '../../blocks/ballpark/block'
import { ballparkFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Fact {
  prompt: string
  answer: number
  unit?: string
  subject?: string
}

const FACT_POOL: Fact[] = [
  { prompt: "Сколько костей в теле взрослого человека?", answer: 206 },
  { prompt: "Сколько клавиш у стандартного фортепиано?", answer: 88 },
  { prompt: "Сколько насечек на ребре американской монеты в 25 центов?", answer: 119, unit: "насечек" },
  { prompt: "Каково среднее расстояние от Земли до Луны?", answer: 384400, unit: "км" },
  { prompt: "Сколько государств входит в ООН?", answer: 193 },
  { prompt: "В каком году вышел первый iPhone?", answer: 2007 },
  { prompt: "Сколько сердец у осьминога?", answer: 3 },
  { prompt: "Какова высота Эйфелевой башни вместе с антенной?", answer: 330, unit: "м" },
  { prompt: "Сколько часовых поясов в России?", answer: 11 },
  { prompt: "За сколько минут солнечный свет доходит до Земли?", answer: 8, unit: "мин" },
  { prompt: "Сколько элементов в периодической таблице?", answer: 118 },
  { prompt: "Какова температура кипения воды по Фаренгейту при нормальном давлении?", answer: 212, unit: "°F" },
  { prompt: "Сколько струн у обычной гитары?", answer: 6 },
  { prompt: "За сколько дней экспедиция Магеллана обогнула Землю?", answer: 1082, unit: "дней" },
  { prompt: "Сколько официальных языков в Швейцарии?", answer: 4 },
  { prompt: "Какую максимальную скорость развивает гепард?", answer: 112, unit: "км/ч" },
  { prompt: "Сколько подтверждённых спутников у Юпитера по данным, использованным в этой игре?", answer: 95 },
  { prompt: "Сколько этажей в Эмпайр-стейт-билдинг?", answer: 102 },
  { prompt: "Сколько струн у стандартной концертной арфы?", answer: 47, unit: "струн" },
  { prompt: "Сколько костей в одной кисти человека?", answer: 27, unit: "костей" },
  { prompt: "Сколько человек побывало на поверхности Луны?", answer: 12, unit: "чел." },
  { prompt: "Сколько всего точек на двух стандартных игральных кубиках?", answer: 42, unit: "точек" },
  { prompt: "Сколько камер в сердце человека?", answer: 4, unit: "камер" },
  { prompt: "Сколько озёр входит в североамериканскую группу Великих озёр?", answer: 5, unit: "озёр" },
  { prompt: "Со сколькими странами граничит Франция в континентальной Европе?", answer: 8, unit: "стран" },
  { prompt: "Из скольких клеток состоит шахматная доска?", answer: 64, unit: "клеток" },
]

const ROUNDS_PER_GAME = 6

function deckFrom(facts: Fact[]): RoundInstance[] {
  return facts.map((f) => ({
    block: 'ballpark',
    content: {
      subject: f.subject ?? '',
      prompt: f.prompt,
      image: '',
      unit: f.unit ?? '',
      answer: f.answer,
      timer: 30,
    },
  }))
}

/** The built-in pool as flat deck rows; a creator Quiz Deck (prompt + answer (+ unit)
 *  columns) overrides these. */
const DEFAULT_ROWS = FACT_POOL.map((f) => ({ prompt: f.prompt, answer: f.answer, unit: f.unit ?? '', subject: f.subject ?? '' }))
const rowToFact = (r: Record<string, string | number>): Fact => ({
  prompt: String(r.prompt),
  answer: Number(r.answer),
  unit: r.unit ? String(r.unit) : undefined,
  subject: r.subject ? String(r.subject) : undefined,
})

export const ballpark = defineGame({
  manifest: {
    id: 'ballpark',
    name: 'Ближе всех',
    version: '0.1.0',
    description: 'Назовите число. Победит тот, чей ответ ближе всего к правильному.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 1,
    flagship: true,
  },
  blocks: [ballparkBlock],
  defaultConfig: { title: 'Ближе всех', rounds: deckFrom(FACT_POOL.slice(0, ROUNDS_PER_GAME)) },
  // Deck-feedable: a creator can attach a Quiz Deck (prompt + answer (+ unit) columns)
  // to play their own number questions. The `answer` column is withheld from non-owners.
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'quiz', fromRow: ballparkFromRow, answerColumns: ['answer', 'value'], requires: [['prompt', 'question', 'q'], ['answer', 'value', 'number']] },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Ближе всех', rounds: deckFrom(seededShuffle(`ballpark:${seed}`)(rows).slice(0, n).map(rowToFact)) }
  },
  roundOptions: { min: 3, max: 12, default: ROUNDS_PER_GAME, label: "Вопросы" },
})
