/**
 * Survey (Family Feud, authored). Each round shows a question with a hidden board
 * of the top answers; players name as many as they can, and each board answer they
 * find scores its points. A single-block composition over the `survey` block,
 * drawing a fresh set of questions each play (seeded by the room).
 *
 * Deck-feedable: attach a quiz deck where each row is a question + an `answers`
 * column listing the board ("Pepperoni:35 | Cheese:25 | ...", points optional). The
 * board is withheld from non-owners (the survey block's redaction).
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { surveyBlock } from '../../blocks/survey/block'
import { parseBoard } from '../../blocks/survey/logic'
import { surveyFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Row {
  prompt: string
  answers: string
}

/** Built-in surveys (broadly answerable, party-safe, no brand names). Each board is
 *  "Answer:points" ranked highest first. A creator deck overrides these. */
const POOL: Row[] = [
  { prompt: "Назовите популярную начинку для пиццы.", answers: "Пепперони:35|Сыр:25|Грибы:15|Колбаса:12|Лук:8|Ананас:5" },
  { prompt: "Что люди делают перед сном?", answers: "Чистят зубы:30|Читают:20|Принимают душ:15|Смотрят телефон:15|Ставят будильник:12|Перекусывают:8" },
  { prompt: "Назовите причину опоздания.", answers: "Пробки:35|Проспал:25|Плохая погода:15|Потерял ключи:12|Дети:8|Зашёл за кофе:5" },
  { prompt: "Назовите фрукт.", answers: "Яблоко:30|Банан:25|Апельсин:18|Виноград:12|Клубника:10|Манго:5" },
  { prompt: "Что есть на кухне?", answers: "Холодильник:25|Плита:20|Раковина:18|Микроволновка:15|Духовка:12|Тостер:10" },
  { prompt: "Назовите домашнего питомца.", answers: "Собака:40|Кот:30|Рыбка:12|Хомяк:8|Птица:6|Кролик:4" },
  { prompt: "Какой бывает погода?", answers: "Дождь:30|Солнце:25|Снег:20|Ветер:12|Облачно:8|Гроза:5" },
  { prompt: "Что берут на пляж?", answers: "Полотенце:25|Крем от солнца:22|Зонт:18|Перекус:12|Книга:12|Солнечные очки:11" },
  { prompt: "Что едят на завтрак?", answers: "Яйца:30|Хлопья:22|Тосты:18|Блины:15|Бекон:10|Фрукты:5" },
  { prompt: "Назовите цвет.", answers: "Синий:30|Красный:25|Зелёный:18|Жёлтый:12|Фиолетовый:8|Оранжевый:7" },
  { prompt: "Что берут в отпуск?", answers: "Одежда:25|Телефон:20|Паспорт:18|Фотоаппарат:15|Крем от солнца:12|Перекус:10" },
  { prompt: "Как можно приготовить яйца?", answers: "Яичница-болтунья:30|Глазунья:25|Вкрутую:20|Пашот:15|Омлет:10" },
]

const ROUNDS_PER_GAME = 5

function roundsFrom(rows: Row[]): RoundInstance[] {
  return rows.map((r) => ({
    block: 'survey',
    content: { prompt: r.prompt, answers: parseBoard(r.answers), guessCount: 3, timer: 45 },
  }))
}

/** The built-in pool as deck rows; a creator quiz deck overrides these. */
const DEFAULT_ROWS = POOL.map((r) => ({ prompt: r.prompt, answers: r.answers }))

export const survey = defineGame({
  manifest: {
    id: 'survey',
    name: 'Самый популярный ответ',
    version: '0.1.0',
    description: 'Угадайте, какие ответы на вопрос оказались самыми популярными.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 1,
    flagship: true,
  },
  blocks: [surveyBlock],
  defaultConfig: { title: 'Самый популярный ответ', rounds: roundsFrom(POOL.slice(0, 3)) },
  contentPool: {
    defaultRows: DEFAULT_ROWS,
    deckKind: 'quiz',
    fromRow: surveyFromRow,
    answerColumns: ['answers', 'board'],
    requires: [['prompt', 'question'], ['answers', 'board']],
  },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    const picked = seededShuffle(`survey:${seed}`)(rows)
      .slice(0, n)
      .map((r) => ({ prompt: String(r.prompt), answers: String(r.answers) }))
    return { title: 'Самый популярный ответ', rounds: roundsFrom(picked) }
  },
  roundOptions: { min: 3, max: 12, default: ROUNDS_PER_GAME, label: 'Surveys' },
})
