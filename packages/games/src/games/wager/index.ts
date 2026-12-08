/**
 * Wager, high-stakes trivia. Each round is a multiple-choice question; before you
 * answer you bet a tier of points (100 / 300 / 500) on it. Right adds your bet,
 * wrong subtracts it. Everyone starts at a base bankroll and the richest wins. A
 * single-block composition over the `wager` block, drawing a fresh set of questions
 * each play (seeded by the room).
 *
 * Deck-feedable: attach a quiz deck (question + options + the correct answer) and
 * the host plays your questions. The correct option is withheld from non-owners.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { wagerBlock } from '../../blocks/wager/block'
import { choiceFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Q {
  prompt: string
  options: string[]
  /** 0-based index of the correct option. */
  correct: number
}

/** Built-in questions (fact-checked; the correct index is 0-based). A creator deck overrides these. */
const QUESTION_POOL: Q[] = [
  { prompt: "Какая столица Австралии?", options: ["Сидней", "Мельбурн", "Канберра", "Перт"], correct: 2 },
  { prompt: "Какая планета самая большая в Солнечной системе?", options: ["Земля", "Юпитер", "Сатурн", "Марс"], correct: 1 },
  { prompt: "Сколько костей в теле взрослого человека?", options: ["196", "206", "216", "226"], correct: 1 },
  { prompt: "Какой газ растения поглощают для фотосинтеза?", options: ["Кислород", "Углекислый газ", "Азот", "Водород"], correct: 1 },
  { prompt: "Какой океан самый большой?", options: ["Атлантический", "Индийский", "Северный Ледовитый", "Тихий"], correct: 3 },
  { prompt: "Кто написал «Мону Лизу»?", options: ["Микеланджело", "Леонардо да Винчи", "Рафаэль", "Донателло"], correct: 1 },
  { prompt: "Какой химический символ у золота?", options: ["Go", "Gd", "Au", "Ag"], correct: 2 },
  { prompt: "Какое наземное животное самое высокое?", options: ["Слон", "Жираф", "Лошадь", "Верблюд"], correct: 1 },
  { prompt: "Сколько материков на Земле по школьной классификации России?", options: ["Пять", "Семь", "Шесть", "Восемь"], correct: 2 },
  { prompt: "Какой природный минерал самый твёрдый по шкале Мооса?", options: ["Кварц", "Алмаз", "Гранит", "Сталь"], correct: 1 },
  { prompt: "Какое простое число самое маленькое?", options: ["0", "1", "2", "3"], correct: 2 },
  { prompt: "Какой из этих газов относится к благородным?", options: ["Кислород", "Азот", "Неон", "Водород"], correct: 2 },
  { prompt: "Какая столица Японии?", options: ["Осака", "Киото", "Токио", "Нагоя"], correct: 2 },
  { prompt: "Какова приблизительная скорость света в вакууме?", options: ["3 000 км/с", "30 000 км/с", "300 000 км/с", "3 млн км/с"], correct: 2 },
  { prompt: "Какая страна самая большая по площади?", options: ["Канада", "Китай", "США", "Россия"], correct: 3 },
  { prompt: "Сколько струн у обычной гитары?", options: ["Четыре", "Пять", "Шесть", "Семь"], correct: 2 },
]

const ROUNDS_PER_GAME = 8

function rowsToRounds(rows: Array<Record<string, string | number>>): RoundInstance[] {
  return rows.map((r) => ({
    block: 'wager',
    content: {
      subject: '',
      prompt: String(r.prompt),
      image: '',
      timer: 25,
      options: String(r.options)
        .split('|')
        .map((l) => ({ label: l.trim() }))
        .filter((o) => o.label),
      correct: Number(r.correct),
    },
  }))
}

/** The built-in pool as deck rows; a creator quiz deck overrides these. */
const DEFAULT_ROWS = QUESTION_POOL.map((q) => ({ prompt: q.prompt, options: q.options.join('|'), correct: q.correct }))

export const wager = defineGame({
  manifest: {
    id: 'wager',
    name: 'Викторина со ставками',
    version: '0.1.0',
    description: 'Поставьте часть баллов на свой ответ. Угадали — ставка прибавится, ошиблись — спишется.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 1,
    flagship: true,
  },
  blocks: [wagerBlock],
  defaultConfig: { title: 'Викторина со ставками', rounds: rowsToRounds(DEFAULT_ROWS.slice(0, 5)) },
  contentPool: {
    defaultRows: DEFAULT_ROWS,
    deckKind: 'quiz',
    fromRow: choiceFromRow,
    answerColumns: ['correct', 'answer'],
    requires: [['prompt', 'question', 'q'], ['options', 'choices', 'option1', 'a']],
  },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Викторина со ставками', rounds: rowsToRounds(seededShuffle(`wager:${seed}`)(rows).slice(0, n)) }
  },
  roundOptions: { min: 3, max: 15, default: ROUNDS_PER_GAME, label: "Вопросы" },
})
