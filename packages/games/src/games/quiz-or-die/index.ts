/**
 * QUIZ OR DIE, a Trivia-Murder-Party-style "Game From Doot": a cartoon villain
 * hosts a deadly quiz show on the big screen, the room answers trivia on their
 * phones, wrong answers are dragged to the Cellar for a game of chance, the dead
 * play on as ghosts, and a finale Escape race crowns the sole survivor.
 *
 * This is a CUSTOM-FLOW game (like Truth or Share / Circuit Cypher): it ships a
 * custom Host + Player that drive the whole cinematic show over the relay's `/x/`
 * channels, with the parked `cellar` round giving the engine a round to sit on. All
 * the outcome logic is the pure, tested code in `quiz-or-die-logic.ts`.
 */
import { defineGame } from '@doot-games/sdk'
import { cellarBlock } from '../../blocks/cellar/block'
import type { CellarFinalCat, CellarQuestion } from '../../blocks/cellar/block'
import { cellarRowFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'
import QuizOrDieHost from './Host.vue'
import QuizOrDiePlayer from './Player.vue'

/** The trivia bank: morbid, but every answer is real. `c` is the correct index. */
const QUESTIONS: CellarQuestion[] = [
  { cat: "МРАЧНАЯ ГЕОГРАФИЯ", q: "Какое море омывает Саудовскую Аравию?", a: ["Красное", "Берингово", "Каспийское", "Чёрное"], c: 0 },
  { cat: "ЗЛОВЕЩИЕ ЧИСЛА", q: "Какие числа повторяются в сериале «Остаться в живых»?", a: ["4 8 15 16 23 42", "1 2 3 5 8 13", "3 6 9 12 15 18", "7 14 21 28 35 42"], c: 0 },
  { cat: "АНАТОМИЯ СТРАХА", q: "Какой орган перекачивает кровь по телу?", a: ["Печень", "Сердце", "Селезёнка", "Поджелудочная железа"], c: 1 },
  { cat: "МЁРТВЫЕ ЯЗЫКИ", q: "Как переводится латинское «memento mori»?", a: ["Лови момент", "Помни о жизни", "Помни о смерти", "Отныне и навсегда"], c: 2 },
  { cat: "ГЕРОИ УЖАСТИКОВ", q: "Кто такой граф Дракула в романе Брэма Стокера?", a: ["Оборотень", "Призрак", "Вампир", "Зомби"], c: 2 },
  { cat: "ЖУТКИЕ ФАКТЫ", q: "Сколько костей в теле взрослого человека?", a: ["106", "186", "206", "256"], c: 2 },
  { cat: "ПОГРЕБЁННЫЙ ГОРОД", q: "Какой древний город погребло извержение Везувия в 79 году?", a: ["Троя", "Помпеи", "Карфаген", "Атлантида"], c: 1 },
  { cat: "ЖУТКАЯ ХИМИЯ", q: "Какой ядовитый элемент когда-то использовали в зелёных обоях викторианской эпохи?", a: ["Мышьяк", "Гелий", "Кальций", "Неон"], c: 0 },
  { cat: "ЗУБАСТЫЕ", q: "Какой вид акул самый крупный?", a: ["Большая белая", "Тигровая", "Китовая", "Акула-молот"], c: 2 },
  { cat: "ИСТОРИЯ ЭПИДЕМИЙ", q: "Какую болезнь называли Чёрной смертью в XIV веке?", a: ["Холеру", "Чуму", "Оспу", "Тиф"], c: 1 },
  { cat: "НОЧНОЕ НЕБО", q: "Какая звезда ближе всего к Земле?", a: ["Полярная", "Сириус", "Проксима Центавра", "Солнце"], c: 3 },
  { cat: "СКАЗОЧНЫЙ ДЕТЕКТИВ", q: "Кто в сказке братьев Гримм отравился яблоком?", a: ["Золушка", "Белоснежка", "Рапунцель", "Гретель"], c: 1 },
  { cat: "МЁРТВОЕ МОРЕ", q: "Чего нет у Мёртвого моря, из-за чего в нём накапливаются соли?", a: ["Стока", "Рыб", "Приливов", "Дна"], c: 0 },
  { cat: "ЯДЫ", q: "Какой металл, применявшийся при изготовлении шляп, мог вызвать отравление у шляпников?", a: ["Свинец", "Ртуть", "Кадмий", "Таллий"], c: 1 },
  { cat: "НОЧНЫЕ СОЗДАНИЯ", q: "Какое млекопитающее умеет активно летать?", a: ["Белка-летяга", "Летучая мышь", "Сахарный поссум", "Шерстокрыл"], c: 1 },
  { cat: "СОКРОВИЩА В ГРОБНИЦЕ", q: "Чью гробницу нашли почти нетронутой в 1922 году?", a: ["Рамсеса II", "Тутанхамона", "Хеопса", "Эхнатона"], c: 1 },
  { cat: "РАСТЕНИЯ-ХИЩНИКИ", q: "Какое растение ловит и переваривает насекомых с помощью листьев-ловушек?", a: ["Венерина мухоловка", "Алоэ вера", "Бамбук", "Плющ"], c: 0 },
  { cat: "БОЛЕЗНИ", q: "Какую болезнь объявили полностью искоренённой в мире в 1980 году?", a: ["Полиомиелит", "Корь", "Натуральную оспу", "Малярию"], c: 2 },
  { cat: "ЛЕДЯНЫЕ МИРЫ", q: "В атмосфере какой планеты зафиксировали самую низкую температуру?", a: ["Нептун", "Уран", "Плутон", "Сатурн"], c: 1 },
  { cat: "ОПАСНЫЕ УКУСЫ", q: "Какое животное приводит к наибольшему числу человеческих смертей в год?", a: ["Акула", "Змея", "Комар", "Крокодил"], c: 2 },
  { cat: "НА ДНЕ", q: "В каком желобе находится самая глубокая известная точка океана?", a: ["Пуэрто-Риканский", "Марианский", "Зондский", "Тонга"], c: 1 },
  { cat: "ЯД В КАСТРЮЛЕ", q: "Какое вещество делает сырую красную фасоль опасной?", a: ["Цианид", "Лектин", "Мышьяк", "Соланин"], c: 1 },
  { cat: "ПРИЗРАКИ ИСТОРИИ", q: "Какой корабль затонул в первом рейсе в 1912 году?", a: ["«Лузитания»", "«Титаник»", "«Бисмарк»", "«Эндьюранс»"], c: 1 },
  { cat: "КОСТИ", q: "Как называется самая маленькая кость в теле человека?", a: ["Стремечко", "Бедренная кость", "Копчик", "Надколенник"], c: 0 },
  { cat: "ЯДОВИТЫЕ ОБИТАТЕЛИ", q: "Какую рыбу считают одной из самых ядовитых в мире?", a: ["Крылатка", "Рыба-камень", "Иглобрюх", "Скат"], c: 1 },
  { cat: "ЗАМЁРЗШИЙ ВО ВРЕМЕНИ", q: "Как прозвали мумию ледяного человека, найденную в Альпах?", a: ["Эци", "Фрости", "Клаус", "Ханс"], c: 0 },
  { cat: "СТИХИЯ", q: "Как называется сильно вращающийся столб воздуха, который касается земли?", a: ["Ураган", "Торнадо", "Муссон", "Циклон"], c: 1 },
  { cat: "МРАЧНАЯ МАТЕМАТИКА", q: "Сколько примерно раз в сутки бьётся сердце человека?", a: ["1 000", "10 000", "100 000", "1 000 000"], c: 2 },
  { cat: "НЕВИДИМАЯ УГРОЗА", q: "Какой газ без запаха называют «тихим убийцей»?", a: ["Углекислый газ", "Угарный газ", "Кислород", "Азот"], c: 1 },
]

/** Finale categories: tap every option that BELONGS (`ok: true`). */
const FINAL_CATS: CellarFinalCat[] = [
  { cat: "АПОСТОЛЫ ИИСУСА", opts: [{ t: "Фома", ok: true }, { t: "Матфей", ok: true }, { t: "Иоанн", ok: true }, { t: "Голиаф", ok: false }, { t: "Цезарь", ok: false }] },
  { cat: "ПЛАНЕТЫ СОЛНЕЧНОЙ СИСТЕМЫ", opts: [{ t: "Марс", ok: true }, { t: "Юпитер", ok: true }, { t: "Плутон", ok: false }, { t: "Орион", ok: false }, { t: "Венера", ok: true }] },
  { cat: "ПРЕЗИДЕНТЫ США", opts: [{ t: "Линкольн", ok: true }, { t: "Франклин", ok: false }, { t: "Гамильтон", ok: false }, { t: "Рузвельт", ok: true }, { t: "Кеннеди", ok: true }] },
  { cat: "ЯДОВИТЫЕ ЖИВОТНЫЕ", opts: [{ t: "Кобра", ok: true }, { t: "Скорпион", ok: true }, { t: "Дельфин", ok: false }, { t: "Кубомедуза", ok: true }, { t: "Кролик", ok: false }] },
  { cat: "ГРЕЧЕСКИЕ БОГИ", opts: [{ t: "Зевс", ok: true }, { t: "Тор", ok: false }, { t: "Аид", ok: true }, { t: "Аполлон", ok: true }, { t: "Ра", ok: false }] },
  { cat: "ОСНОВНЫЕ ЦВЕТА ПАЛИТРЫ ХУДОЖНИКА", opts: [{ t: "Красный", ok: true }, { t: "Зелёный", ok: false }, { t: "Синий", ok: true }, { t: "Жёлтый", ok: true }, { t: "Фиолетовый", ok: false }] },
  { cat: "ОКЕАНЫ МИРА", opts: [{ t: "Тихий", ok: true }, { t: "Атлантический", ok: true }, { t: "Средиземное море", ok: false }, { t: "Индийский", ok: true }, { t: "Каспийское море", ok: false }] },
  { cat: "ОТТЕНКИ КРАСНОГО", opts: [{ t: "Малиновый", ok: true }, { t: "Сине-зелёный", ok: false }, { t: "Алый", ok: true }, { t: "Бордовый", ok: true }, { t: "Индиго", ok: false }] },
  { cat: "ЧАСТИ СВЕТА", opts: [{ t: "Африка", ok: true }, { t: "Европа", ok: true }, { t: "Гренландия", ok: false }, { t: "Азия", ok: true }, { t: "Атлантида", ok: false }] },
  { cat: "СТОЛИЦЫ СТРАН", opts: [{ t: "Токио", ok: true }, { t: "Сидней", ok: false }, { t: "Каир", ok: true }, { t: "Оттава", ok: true }, { t: "Нью-Йорк", ok: false }] },
  { cat: "БЛАГОРОДНЫЕ ГАЗЫ", opts: [{ t: "Гелий", ok: true }, { t: "Кислород", ok: false }, { t: "Неон", ok: true }, { t: "Аргон", ok: true }, { t: "Водород", ok: false }] },
  { cat: "ПЬЕСЫ ШЕКСПИРА", opts: [{ t: "«Гамлет»", ok: true }, { t: "«Макбет»", ok: true }, { t: "«Ад»", ok: false }, { t: "«Отелло»", ok: true }, { t: "«Фауст»", ok: false }] },
]

const DEFAULT_QPG = 7

/** The built-in trivia bank as flat deck rows (options pipe-joined, `correct` 0-based); a
 *  creator Quiz Deck (question + options + correct, plus an optional category) overrides
 *  these. The finale categories stay built-in. */
const DEFAULT_ROWS = QUESTIONS.map((q) => ({ cat: q.cat, question: q.q, options: q.a.join('|'), correct: q.c }))
const rowToQuestion = (r: Record<string, string | number>): CellarQuestion => ({
  cat: String(r.cat ?? ''),
  q: String(r.question),
  a: String(r.options).split('|'),
  c: Number(r.correct),
})
/** A finale "tap all that belong" row -> a CellarFinalCat (its `belong` column lists the
 *  option texts that belong; the rest are decoys). */
const rowToFinalCat = (r: Record<string, string | number>): CellarFinalCat => {
  // Case-insensitive match between an option's text and the belong list, so a creator who
  // writes "mars" in `belong` still marks the "Mars" option as belonging.
  const belong = new Set(String(r.belong).split('|').map((s) => s.trim().toLowerCase()))
  return { cat: String(r.cat ?? ''), opts: String(r.options).split('|').map((t) => ({ t, ok: belong.has(t.trim().toLowerCase()) })) }
}

export const quizOrDie = defineGame({
  manifest: {
    id: 'quiz-or-die',
    name: 'Викторина на выживание',
    version: '0.1.0',
    description: 'Правильный ответ ведёт к выходу, ошибка отправляет в Подвал. Доберитесь до спасения!',
    author: 'Doot',
    capabilities: ['timer', 'music'],
    minPlayers: 2,
    maxPlayers: 10,
    flagship: true,
  },
  blocks: [cellarBlock],
  components: { Host: QuizOrDieHost, Player: QuizOrDiePlayer },
  // A LEAN preview/fallback only: a small slice, not the whole bank (the live show plays
  // the full pool via buildConfig, and a remix plays its attached deck). Keeping this small
  // means forking/remixing the game carries a tidy config, not 28 embedded questions.
  defaultConfig: {
    title: 'Викторина на выживание',
    rounds: [{ block: 'cellar', content: { qPerGame: 3, answerTime: 12, questions: QUESTIONS.slice(0, 4), finalCats: FINAL_CATS.slice(0, 3) } }],
  },
  // Deck-feedable: a creator attaches a Quiz Deck of trivia (question + options + correct, +
  // optional category). The SAME deck may also carry finale "tap all that belong" rows (a
  // `belong` column lists the options that belong); buildConfig partitions them. Each pool
  // falls back to built-in when the deck has none. `correct`/`belong` are withheld from non-owners.
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'quiz', fromRow: cellarRowFromRow, answerColumns: ['correct', 'answer', 'belong'], requires: [['question', 'prompt', 'q'], ['options', 'choices', 'option1', 'a']] },
  // Shuffle the trivia + finale decks by room so the order differs session to session, seeded
  // so it stays reconnect-stable. A row with a `belong` column feeds the finale; the rest feed
  // the question pool.
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const qRows = rows.filter((r) => r.belong == null || r.belong === '')
    const fRows = rows.filter((r) => r.belong != null && r.belong !== '')
    const questions = (qRows.length ? qRows : DEFAULT_ROWS).map(rowToQuestion)
    const finalCats = fRows.length ? fRows.map(rowToFinalCat) : FINAL_CATS
    return {
      title: 'Викторина на выживание',
      rounds: [
        {
          block: 'cellar',
          content: {
            // Floor of 3, but never more than the trivia available (a small creator deck).
            qPerGame: Math.min(Math.max(3, opts?.rounds ?? DEFAULT_QPG), questions.length),
            answerTime: 12,
            questions: seededShuffle(`qod:q:${seed}`)(questions),
            finalCats: seededShuffle(`qod:f:${seed}`)(finalCats),
          },
        },
      ],
    }
  },
  roundOptions: { min: 3, max: QUESTIONS.length, default: DEFAULT_QPG, label: "Вопросы" },
})
