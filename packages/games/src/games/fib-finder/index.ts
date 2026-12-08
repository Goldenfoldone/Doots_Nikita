/**
 * Fib Finder, the Fibbage flagship: a trivia question with a blank, where each
 * player invents a believable LIE to fill it. The lies are mixed with the one
 * real answer and the room votes for which is TRUE. Dual-axis scoring (the
 * fibvote block): find the truth, and fool the room with your lie.
 *
 * Pure composition, [quip, fibvote, ...]: the quip round collects the lies, the
 * fibvote round derives its options from them and injects the withheld truth. A
 * fresh set of questions is drawn from a pool each play (buildConfig).
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { fibBlock } from '../../blocks/fibvote/block'
import { quipBlock } from '../../blocks/quip/block'
import { factFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Fact {
  /** The question, with a blank ('___') where the answer goes. */
  question: string
  /** The real answer. */
  truth: string
}

/** A pool of brand-free, family-friendly "fill the blank" facts. */
const FACT_POOL: Fact[] = [
  { question: "Как в шутку называют группу сов по-английски?", truth: "Парламент" },
  { question: "Как по-русски называется знак над буквой «й»?", truth: "Кратка" },
  { question: "Где находится самая большая пустыня Земли?", truth: "В Антарктиде" },
  { question: "Какое крупное наземное млекопитающее не умеет прыгать?", truth: "Слон" },
  { question: "Как по-английски называют стаю фламинго, если перевести образное название буквально?", truth: "Великолепие" },
  { question: "Сколько сердец у осьминога?", truth: "Три" },
  { question: "Какого цвета были многие ранние сорта моркови?", truth: "Фиолетового" },
  { question: "Какое мифическое существо считается символом Шотландии?", truth: "Единорог" },
  { question: "Как называется часть тела креветки, в которой находится сердце?", truth: "Головогрудь" },
  { question: "На что похожи экскременты вомбата?", truth: "На кубики" },
  { question: "На сколько лет некоторые улитки могут уйти в спячку в неблагоприятных условиях?", truth: "На три" },
  { question: "Какое животное упоминается в шуточном названии боязни длинных слов?", truth: "Бегемот" },
  { question: "Банан считается ягодой с точки зрения ботаники. Какой плод из привычных «ягод» ягодой не считается?", truth: "Клубника" },
  { question: "Какого вещества так мало в мёде, что это помогает ему долго храниться?", truth: "Воды" },
  { question: "Молния примерно в пять раз горячее поверхности чего?", truth: "Солнца" },
  { question: "Как древесная лягушка переживает зиму?", truth: "Частично замерзает" },
  { question: "Какой минерал занимает верхнюю ступень шкалы Мооса?", truth: "Алмаз" },
  { question: "Как одним словом назвать детёныша кенгуру по-русски?", truth: "Кенгурёнок" },
  { question: "Какое морское животное создаёт громкий щелчок клешнёй?", truth: "Креветка-щелкун" },
  { question: "За что иногда держатся каланы во сне, чтобы не разойтись по воде?", truth: "За лапы" },
  { question: "Как называется семейная группа львов?", truth: "Прайд" },
  { question: "Как называют группу волков?", truth: "Стая" },
  { question: "Какая птица известна рекордной скоростью в пикировании?", truth: "Сапсан" },
  { question: "Как называется самая высокая трава в мире?", truth: "Бамбук" },
  { question: "Как называют детёныша козы?", truth: "Козлёнок" },
  { question: "Каким танцем пчёлы показывают направление к источнику пищи?", truth: "Виляющим" },
  { question: "Какая планета Солнечной системы самая большая?", truth: "Юпитер" },
  { question: "Какая планета Солнечной системы самая маленькая?", truth: "Меркурий" },
]

const ROUNDS_PER_GAME = 4

function pair(fact: Fact): RoundInstance[] {
  return [
    {
      block: 'quip',
      content: {
        prompt: fact.question,
        placeholder: 'Make up a believable answer...',
        maxLength: 60,
        timer: 60,
      },
    },
    // The fibvote round derives its options from the quip round (the previous
    // round) and mixes in the withheld truth.
    { block: 'fibvote', content: { prompt: fact.question, truth: fact.truth, options: [], timer: 30 } },
  ]
}

function deckFrom(facts: Fact[]): RoundInstance[] {
  return facts.flatMap(pair)
}

/** The built-in pool as flat deck rows; a creator Quiz Deck (question + truth columns)
 *  overrides these. */
const DEFAULT_ROWS = FACT_POOL.map((f) => ({ question: f.question, truth: f.truth }))

/** One flat row -> a Fact (the buildConfig consumes flat rows so a creator deck and the
 *  built-in pool take the identical path). */
const rowToFact = (r: Record<string, string | number>): Fact => ({ question: String(r.question), truth: String(r.truth) })

export const fibFinder = defineGame({
  manifest: {
    id: 'fib-finder',
    name: 'Правда среди выдумок',
    version: '0.1.0',
    description: 'Придумайте правдоподобный ответ и найдите правильный среди чужих выдумок.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [quipBlock, fibBlock],
  defaultConfig: { title: 'Правда среди выдумок', rounds: deckFrom(FACT_POOL.slice(0, ROUNDS_PER_GAME)) },
  // Deck-feedable: a creator can attach a Quiz Deck (question + truth columns) to play
  // their own questions. The `truth` column is the answer key, withheld from non-owners.
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'quiz', fromRow: factFromRow, answerColumns: ['truth', 'answer'], requires: [['question', 'prompt', 'q'], ['truth', 'answer', 'a']] },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Правда среди выдумок', rounds: deckFrom(seededShuffle(`fib:${seed}`)(rows).slice(0, n).map(rowToFact)) }
  },
  roundOptions: { min: 1, max: 8, default: ROUNDS_PER_GAME, label: "Вопросы" },
})
