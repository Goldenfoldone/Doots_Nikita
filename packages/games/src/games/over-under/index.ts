/**
 * Over/Under, fast estimation trivia. Each round names a quantity and a line; the
 * room guesses whether the real figure is OVER or UNDER it. A scored game (correct
 * guesses climb the leaderboard), so it shows the running standings between rounds
 * and works in teams. A single-block composition over the `guess` block with two
 * fixed options, drawing a fresh set of questions each play.
 *
 * Deck-feedable: attach a deck with a `prompt` + a `correct` side (over/under) or a
 * `threshold` + `actual` number to derive it. The correct side is withheld from
 * non-owners (the guess block's redaction), so a saved game never leaks answers.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { guessBlock } from '../../blocks/guess/block'
import { overUnderFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Row {
  prompt: string
  /** 0 = Over, 1 = Under. */
  correct: number
}

/** Built-in questions. Each `correct` is fact-checked against the real figure
 *  (noted in the comment). 0 = Over, 1 = Under. A creator deck overrides these. */
const POOL: Row[] = [
  { prompt: "Эверест выше или ниже 8 000 м?", correct: 0 }, // 8,849 m
  { prompt: "В теле взрослого человека больше или меньше 200 костей?", correct: 0 }, // 206
  { prompt: "На шахматной доске больше или меньше 100 клеток?", correct: 1 }, // 64
  { prompt: "От Земли до Луны больше или меньше 500 000 км?", correct: 1 }, // ~384,400
  { prompt: "Марсианский год длиннее или короче 500 земных суток?", correct: 0 }, // 687
  { prompt: "У осьминога больше или меньше пяти сердец?", correct: 1 }, // 3
  { prompt: "Великая Китайская стена длиннее или короче 10 000 км?", correct: 0 }, // ~21,000
  { prompt: "У рояля больше или меньше 100 клавиш?", correct: 1 }, // 88
  { prompt: "Скорость звука в воздухе больше или меньше 1 000 км/ч?", correct: 0 }, // ~1,235
  { prompt: "Эйфелева башня выше или ниже 300 м?", correct: 0 }, // 330
  { prompt: "Тело человека состоит из воды больше или меньше чем на 50 %?", correct: 0 }, // ~60%
  { prompt: "Тихий океан в самой глубокой точке глубже или мельче 10 000 м?", correct: 0 }, // ~10,935
  { prompt: "Площадь Сахары больше или меньше 5 млн км²?", correct: 0 }, // ~9.2M
  { prompt: "Килиманджаро выше или ниже 6 000 м?", correct: 1 }, // 5,895
  { prompt: "«Титаник» был длиннее или короче 244 м?", correct: 0 }, // 882
  { prompt: "В мозге человека больше или меньше 50 миллиардов нейронов?", correct: 0 }, // ~86B
  { prompt: "Марафон длиннее или короче 40 км?", correct: 0 }, // 26.2
  { prompt: "Нил длиннее или короче 5 000 км?", correct: 0 }, // ~6,650
  { prompt: "В стандартной колоде без джокеров больше или меньше 50 карт?", correct: 0 }, // 52
  { prompt: "Взрослая кошка спит в среднем больше или меньше 20 часов в сутки?", correct: 1 }, // ~14
  { prompt: "Бурдж-Халифа выше или ниже 800 м?", correct: 0 }, // 828
  { prompt: "У Сатурна больше или меньше 30 спутников?", correct: 0 }, // 140+
]

const ROUNDS_PER_GAME = 8

function roundsFrom(rows: Row[]): RoundInstance[] {
  return rows.map((r) => ({
    block: 'guess',
    content: {
      subject: 'Over or Under',
      prompt: r.prompt,
      image: '',
      timer: 20,
      hideUntilReveal: true,
      options: [{ label: "Больше" }, { label: "Меньше" }],
      correct: r.correct,
    },
  }))
}

/** The built-in pool as deck rows; a creator deck overrides these. */
const DEFAULT_ROWS = POOL.map((r) => ({ prompt: r.prompt, correct: r.correct }))

export const overUnder = defineGame({
  manifest: {
    id: 'over-under',
    name: 'Больше или меньше?',
    version: '0.1.0',
    description: 'Прикиньте, больше или меньше загаданное число. За точные догадки начисляются баллы.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 1,
    flagship: true,
  },
  blocks: [guessBlock],
  defaultConfig: { title: 'Больше или меньше?', rounds: roundsFrom(POOL.slice(0, 5)) },
  contentPool: {
    defaultRows: DEFAULT_ROWS,
    deckKind: 'quiz',
    fromRow: overUnderFromRow,
    answerColumns: ['correct', 'answer'],
    requires: [['prompt', 'question'], ['correct', 'answer', 'side']],
  },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    const picked = seededShuffle(`over-under:${seed}`)(rows)
      .slice(0, n)
      .map((r) => ({ prompt: String(r.prompt), correct: Number(r.correct) }))
    return { title: 'Больше или меньше?', rounds: roundsFrom(picked) }
  },
  roundOptions: { min: 3, max: 15, default: ROUNDS_PER_GAME, label: "Вопросы" },
})
