/**
 * Type the Answer, free-text trivia. No multiple choice: every player TYPES the
 * answer on their phone, graded by the tolerant shared matcher (case/space/accent
 * fold, a leading article dropped, small typos forgiven, plus a synonym list). A
 * single-block composition over the `answer` block, drawing a fresh set of
 * questions from a large pool each play (`buildConfig`, seeded by the room code).
 *
 * Deck-feedable: attach a Quiz Deck (question + answer columns, synonyms delimited
 * by `|`) and the host plays your questions instead of the built-in pool. The
 * answer column is withheld from non-owners (`answerColumns`, invariant #3).
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { answerBlock } from '../../blocks/answer/block'
import { answerRowFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

/** One pool row: a question + its accepted answers (synonyms delimited by `|`). */
interface Row {
  prompt: string
  answers: string
}

/** Built-in trivia. Answers list the canonical form first, then common synonyms
 *  (delimited by `|`). Fact-checked, no em dashes. A creator Quiz Deck overrides these. */
const POOL: Row[] = [
  { prompt: "Какая столица Японии?", answers: "Токио" },
  { prompt: "Какую планету называют Красной?", answers: "Марс" },
  { prompt: "Сколько частей света выделяют в школьной географии России?", answers: "Шесть|6" },
  { prompt: "Какой газ растения поглощают для фотосинтеза?", answers: "Углекислый газ|Диоксид углерода|CO2|СО2" },
  { prompt: "Кто написал «Мону Лизу»?", answers: "Леонардо да Винчи|Да Винчи|Леонардо" },
  { prompt: "Какой океан самый большой?", answers: "Тихий|Тихий океан" },
  { prompt: "Какой химический символ у золота?", answers: "Au" },
  { prompt: "В какой стране находится Эйфелева башня?", answers: "Франция|Франции" },
  { prompt: "Какое наземное животное самое высокое?", answers: "Жираф" },
  { prompt: "Сколько сторон у шестиугольника?", answers: "Шесть|6" },
  { prompt: "Какая планета самая большая в Солнечной системе?", answers: "Юпитер" },
  { prompt: "У какого языка больше всего носителей?", answers: "Китайский|Мандаринский|Мандаринский китайский" },
  { prompt: "Какой природный минерал самый твёрдый по шкале Мооса?", answers: "Алмаз" },
  { prompt: "Кто написал «Ромео и Джульетту»?", answers: "Шекспир|Уильям Шекспир" },
  { prompt: "Какое простое число самое маленькое?", answers: "Два|2" },
  { prompt: "При какой температуре по Цельсию замерзает чистая вода при нормальном давлении?", answers: "Ноль|0" },
  { prompt: "В каком океане находится Бермудский треугольник?", answers: "Атлантический|Атлантический океан|Атлантика" },
  { prompt: "Какой металл жидкий при комнатной температуре?", answers: "Ртуть" },
  { prompt: "Какая страна самая большая по площади?", answers: "Россия|Российская Федерация" },
  { prompt: "Сколько струн у обычной гитары?", answers: "Шесть|6" },
  { prompt: "Как называется валюта Японии?", answers: "Иена|Йена" },
  { prompt: "Какой орган перекачивает кровь по телу?", answers: "Сердце" },
  { prompt: "Какая столица Австралии?", answers: "Канберра" },
  { prompt: "Какая планета ближе всего к Солнцу?", answers: "Меркурий" },
  { prompt: "Какая река протекает через Каир?", answers: "Нил" },
  { prompt: "Сколько минут в сутках?", answers: "1440" },
]

const ROUNDS_PER_GAME = 7

/** Split a delimited accepted-answers cell into a list (prefer `|`, then `;`, then `,`). */
function splitAnswers(raw: string): string[] {
  const sep = raw.includes('|') ? '|' : raw.includes(';') ? ';' : ','
  return raw
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean)
}

function roundsFrom(rows: Row[]): RoundInstance[] {
  return rows.map((r) => ({
    block: 'answer',
    content: { subject: '', prompt: r.prompt, image: '', answers: splitAnswers(r.answers), fuzzy: true, timer: 30 },
  }))
}

/** The built-in pool as deck rows; a creator Quiz Deck overrides these. */
const DEFAULT_ROWS = POOL.map((r) => ({ prompt: r.prompt, answers: r.answers }))

export const typeTheAnswer = defineGame({
  manifest: {
    id: 'type-the-answer',
    name: 'Напиши ответ',
    version: '0.1.0',
    description: 'Введите ответ сами. Игра допускает небольшие различия в написании.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 1,
    flagship: true,
  },
  blocks: [answerBlock],
  defaultConfig: { title: 'Напиши ответ', rounds: roundsFrom(POOL.slice(0, ROUNDS_PER_GAME)) },
  contentPool: {
    defaultRows: DEFAULT_ROWS,
    deckKind: 'quiz',
    fromRow: answerRowFromRow,
    answerColumns: ['answers', 'answer'],
    requires: [['question', 'prompt'], ['answers', 'answer']],
  },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    const picked = seededShuffle(`type-the-answer:${seed}`)(rows)
      .slice(0, n)
      .map((r) => ({ prompt: String(r.prompt), answers: String(r.answers) }))
    return { title: 'Напиши ответ', rounds: roundsFrom(picked) }
  },
  roundOptions: { min: 3, max: 15, default: ROUNDS_PER_GAME, label: "Вопросы" },
})
