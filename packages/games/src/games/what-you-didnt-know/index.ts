/**
 * "What, You Didn't Know That?" - a trivia gameshow, the fifth flagship. The big
 * screen is the stage; everyone in the room plays along on their phones (so it
 * works at a convention panel AND at home). Obscure pop-culture multiple choice,
 * with the point value rising each question. The answer is withheld until the
 * dramatic reveal, and the fastest correct answerer "buzzes in" - their phone
 * dings and the stage spotlights them.
 *
 * Pure composition of `buzzer` rounds; a fresh, shuffled set is drawn from a pool
 * each play (buildConfig), with escalating point values assigned by position.
 *
 * NEXT (docs/flagship-games.md): the host-judged 4-contestant panel where an
 * audience member who buzzes in correctly steals the lowest contestant's seat,
 * the quick-draw tiebreaker, the final lightning round, and the specialty rounds
 * (theme songs, poorly described plots, Six Degrees, etc.).
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { buzzerBlock } from '../../blocks/buzzer/block'
import { choiceFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Question {
  prompt: string
  options: string[]
  /** Index of the correct option. */
  correct: number
}

const QUESTION_POOL: Question[] = [
  { prompt: "Кто первым озвучил Микки Мауса?", options: ["Мел Бланк", "Уолт Дисней", "Джим Каммингс", "Микки Руни"], correct: 1 },
  { prompt: "Как называется кофейня из сериала «Друзья»?", options: ["The Grind", "Monk’s", "Central Perk", "Cafe Nervosa"], correct: 2 },
  { prompt: "Какого цвета был световой меч Люка Скайуокера в первом вышедшем фильме «Звёздных войн»?", options: ["Зелёного", "Синего", "Фиолетового", "Красного"], correct: 1 },
  { prompt: "Какого героя видеоигр сначала звали Джампменом?", options: ["Соника", "Линка", "Марио", "Донки Конга"], correct: 2 },
  { prompt: "Какой породы Скуби-Ду?", options: ["Боксёр", "Немецкий дог", "Мастиф", "Лабрадор"], correct: 1 },
  { prompt: "Какая группа выпустила альбом The Dark Side of the Moon?", options: ["Led Zeppelin", "Genesis", "Pink Floyd", "The Who"], correct: 2 },
  { prompt: "Какой фильм 1990-х собрал больше всего денег в мировом прокате?", options: ["«Парк юрского периода»", "«Титаник»", "«Король Лев»", "«День независимости»"], correct: 1 },
  { prompt: "Что за игрушка Вуди из «Истории игрушек»?", options: ["Заводной робот", "Фигурка супергероя", "Ковбой со шнурком", "Плюшевый мишка"], correct: 2 },
  { prompt: "Как называется вымышленный металл из Ваканды?", options: ["Адамантий", "Вибраниум", "Мифрил", "Унобтаний"], correct: 1 },
  { prompt: "В каком научно-фантастическом фильме 1982 года есть персонаж Рой Батти?", options: ["«Трон»", "«Бегущий по лезвию»", "«Нечто»", "«Инопланетянин»"], correct: 1 },
  { prompt: "Какой клип первым показали на MTV?", options: ["Thriller", "Take On Me", "Video Killed the Radio Star", "Money for Nothing"], correct: 2 },
  { prompt: "Какой из этих полнометражных рисованных мультфильмов Disney вышел первым?", options: ["«Белоснежка и семь гномов»", "«Пароходик Вилли»", "«Фантазия»", "«Пиноккио»"], correct: 0 },
  { prompt: "Как называется королевство в «Холодном сердце»?", options: ["Корона", "Эренделл", "Тридевятое королевство", "Данброх"], correct: 1 },
  { prompt: "Какую таблетку выбирает Нео в «Матрице»?", options: ["Синюю", "Зелёную", "Красную", "Жёлтую"], correct: 2 },
  { prompt: "Кто озвучил Джинна в оригинальном «Аладдине» 1992 года?", options: ["Эдди Мерфи", "Робин Уильямс", "Стив Мартин", "Билли Кристал"], correct: 1 },
  { prompt: "В какой стране находится Великая пирамида Гизы?", options: ["Мексика", "Египет", "Греция", "Ирак"], correct: 1 },
  { prompt: "Какой океан самый большой?", options: ["Атлантический", "Индийский", "Тихий", "Северный Ледовитый"], correct: 2 },
  { prompt: "Кто написал «Мону Лизу»?", options: ["Винсент ван Гог", "Пабло Пикассо", "Леонардо да Винчи", "Микеланджело"], correct: 2 },
  { prompt: "Какая формула у воды?", options: ["CO2", "H2O", "O2", "NaCl"], correct: 1 },
  { prompt: "Какая планета ближе всего к Солнцу?", options: ["Венера", "Земля", "Меркурий", "Марс"], correct: 2 },
  { prompt: "Сколько материков на Земле по школьной классификации России?", options: ["Пять", "Семь", "Шесть", "Восемь"], correct: 2 },
  { prompt: "Какая гора самая высокая над уровнем моря?", options: ["К2", "Эверест", "Килиманджаро", "Денали"], correct: 1 },
  { prompt: "Какое животное называют царём зверей?", options: ["Тигр", "Лев", "Слон", "Горилла"], correct: 1 },
]

const ROUNDS_PER_GAME = 6
const SUBJECT = "What, You Didn't Know That?"

/** Build one buzzer round, worth `points` (rises with each question). */
function toRound(q: Question, points: number): RoundInstance {
  return {
    block: 'buzzer',
    content: {
      subject: SUBJECT,
      prompt: q.prompt,
      image: '',
      timer: 20,
      options: q.options.map((label) => ({ label })),
      correct: q.correct,
      points,
    },
  }
}

/** Assign escalating values: question 1 = 100, question 2 = 200, ... */
function deckFrom(questions: Question[]): RoundInstance[] {
  return questions.map((q, i) => toRound(q, (i + 1) * 100))
}

/** The built-in pool as flat deck rows (options pipe-joined; `correct` is the 0-based
 *  index). A creator Quiz Deck (question + options + correct columns) overrides these. */
const DEFAULT_ROWS = QUESTION_POOL.map((q) => ({ prompt: q.prompt, options: q.options.join('|'), correct: q.correct }))
const rowToQuestion = (r: Record<string, string | number>): Question => ({
  prompt: String(r.prompt),
  options: String(r.options).split('|'),
  correct: Number(r.correct),
})

export const whatYouDidntKnow = defineGame({
  manifest: {
    id: 'what-you-didnt-know',
    name: 'А вы знали?',
    version: '0.1.0',
    description: 'Отвечайте на вопросы на скорость. Чем дальше игра, тем выше ставки.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 1,
    flagship: true,
  },
  blocks: [buzzerBlock],
  defaultConfig: { title: SUBJECT, rounds: deckFrom(QUESTION_POOL.slice(0, ROUNDS_PER_GAME)) },
  // Deck-feedable: a creator can attach a Quiz Deck (question + options + correct columns)
  // to play their own multiple-choice questions. The `correct` index is the answer key,
  // withheld from non-owners (the options stay visible, like any buzzer round).
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'quiz', fromRow: choiceFromRow, answerColumns: ['correct', 'answer'], requires: [['prompt', 'question', 'q'], ['options', 'choices', 'option1', 'a']] },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: SUBJECT, rounds: deckFrom(seededShuffle(`wydk:${seed}`)(rows).slice(0, n).map(rowToQuestion)) }
  },
  roundOptions: { min: 3, max: 12, default: ROUNDS_PER_GAME, label: "Вопросы" },
})
