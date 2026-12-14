/**
 * A server-safe catalog of the first-party game types, plain data only, with
 * NO imports of blocks or `.vue` views. The Nitro server (e.g. saved-games
 * validation) and any pure context can import this without pulling the Vue
 * component graph that `registry.ts` brings in. A test asserts it stays in sync
 * with the real registry (`catalog.test.ts`).
 */
import type { DeckKind } from '@doot-games/sdk'

export interface GameCatalogEntry {
  id: string
  name: string
  description: string
  /** Semver from the plugin manifest (surfaced on cards as "vX.Y.Z"). */
  version: string
  /** A first-party, ready-to-play "Game From Doot" (deeply replayable, host-now)
   *  vs an editor template/building-block type. */
  flagship: boolean
  /** Deck-feedable pool game: a creator can attach a deck of this `deckKind` to play
   *  their own content. `placeholderBlock` is the make block stored as the (vestigial)
   *  saved-config round — the host regenerates rounds from the deck via buildConfig.
   *  `answerColumns` (when present) names the attached deck's answer-bearing columns, so
   *  the serve path can withhold them from non-owners (invariant #3). A test keeps all of
   *  this in sync with the plugin's `contentPool` + defaultConfig. */
  pool?: { deckKind: DeckKind; placeholderBlock: string; answerColumns?: string[] }
}

export const gameCatalog: GameCatalogEntry[] = [
  { id: 'guess', name: 'Угадай ответ', version: '0.2.0', flagship: false, description: 'Выбери правильный вариант из предложенных.' },
  { id: 'rate', name: 'Оценки', version: '0.2.0', flagship: false, description: 'Поставь каждому варианту оценку по шкале.' },
  { id: 'poll', name: 'Опрос', version: '0.1.0', flagship: false, description: 'Голосуй и смотри, что выбрали остальные.' },
  { id: 'rank', name: 'Рейтинг', version: '0.1.0', flagship: false, description: 'Расставь варианты по порядку и сравни общий рейтинг.' },
  { id: 'draw', name: 'Нарисуй', version: '0.1.0', flagship: false, description: 'Нарисуй ответ на телефоне и покажи его на общем экране.' },
  { id: 'buzzer', name: 'Кто быстрее?', version: '0.1.0', flagship: false, description: 'Нажми кнопку первым и дай правильный ответ.' },
  { id: 'votebox', name: 'Угадай и оцени', version: '0.2.0', flagship: false, description: 'Угадай правильный вариант, затем оцени ответы.' },
  { id: 'quip-clash', name: 'Битва шуток', version: '0.1.0', flagship: true, description: 'Придумай остроумный ответ и проголосуй за лучшую шутку.', pool: { deckKind: 'prompt', placeholderBlock: 'quip' } },
  { id: 'mad-libs', name: 'Истории с пропусками', version: '0.1.0', flagship: true, description: 'Заполни пропуски и выбери самую смешную версию истории.', pool: { deckKind: 'generic', placeholderBlock: 'fill' } },
  { id: 'split-room', name: 'Лагерь «за», лагерь «против»', version: '0.1.0', flagship: true, description: 'Предложи дилемму, которая разделит компанию на два лагеря.', pool: { deckKind: 'prompt', placeholderBlock: 'fill' } },
  { id: 'fib-finder', name: 'Правда среди выдумок', version: '0.1.0', flagship: true, description: 'Придумай убедительный вымысел и найди среди ответов правду.', pool: { deckKind: 'quiz', placeholderBlock: 'quip', answerColumns: ['truth', 'answer'] } },
  { id: 'sketch-spot', name: 'Битва рисунков', version: '0.1.0', flagship: true, description: 'Нарисуй задание и проголосуй за лучший рисунок.', pool: { deckKind: 'prompt', placeholderBlock: 'draw' } },
  { id: 'circuit-cypher', name: 'Рэп-батл роботов', version: '0.3.0', flagship: true, description: 'Придумай рифмы для роботов, пока зрители выбирают победителя.' },
  { id: 'what-you-didnt-know', name: 'А вы знали?', version: '0.1.0', flagship: true, description: 'Отвечай на вопросы на скорость и набирай очки.', pool: { deckKind: 'quiz', placeholderBlock: 'buzzer', answerColumns: ['correct', 'answer'] } },
  { id: 'backronym', name: 'Расшифруй по-своему', version: '0.1.0', flagship: true, description: 'Расшифруй буквы по-своему и выбери лучший вариант.', pool: { deckKind: 'prompt', placeholderBlock: 'quip' } },
  { id: 'open-mic', name: 'Открытый микрофон', version: '0.1.0', flagship: true, description: 'Напиши шутку для выступления и выбери самую смешную.', pool: { deckKind: 'prompt', placeholderBlock: 'quip' } },
  { id: 'hivemind', name: 'На одной волне', version: '0.1.0', flagship: true, description: 'Угадай, какой ответ даст большинство игроков.', pool: { deckKind: 'prompt', placeholderBlock: 'hivemind' } },
  { id: 'most-likely', name: 'Кто скорее всего…', version: '0.1.0', flagship: true, description: 'Проголосуй за того, кому больше всего подходит описание.', pool: { deckKind: 'prompt', placeholderBlock: 'mostlikely' } },
  { id: 'ballpark', name: 'Ближе всех', version: '0.1.0', flagship: true, description: 'Назови число как можно ближе к правильному ответу.', pool: { deckKind: 'quiz', placeholderBlock: 'ballpark', answerColumns: ['answer', 'value'] } },
  { id: 'faker', name: 'Самозванец', version: '0.1.0', flagship: true, description: 'Давай подсказки к секретному слову и вычисли самозванца.', pool: { deckKind: 'card', placeholderBlock: 'faker', answerColumns: ['word', 'secret'] } },
  { id: 'truth-or-share', name: 'Правда или фото', version: '0.1.0', flagship: true, description: 'Выбери игрока, который ответит на вопрос или пропустит ход.', pool: { deckKind: 'prompt', placeholderBlock: 'spotlight' } },
  { id: 'quiz-or-die', name: 'Викторина на выживание', version: '0.1.0', flagship: true, description: 'Отвечай правильно, чтобы выбраться из подвала.', pool: { deckKind: 'quiz', placeholderBlock: 'cellar', answerColumns: ['correct', 'answer', 'belong'] } },
  { id: 'anagrams', name: 'Анаграммы', version: '0.1.0', flagship: true, description: 'Соберите слово из перемешанных букв за 35 секунд.' },
  { id: 'type-the-answer', name: 'Напиши ответ', version: '0.1.0', flagship: true, description: 'Напечатай ответ на вопрос своими словами.', pool: { deckKind: 'quiz', placeholderBlock: 'answer', answerColumns: ['answers', 'answer'] } },
  { id: 'would-you-rather', name: 'Что бы вы выбрали?', version: '0.1.0', flagship: true, description: 'Выбери один из двух вариантов и сравни свой ответ с другими.', pool: { deckKind: 'generic', placeholderBlock: 'poll' } },
  { id: 'tier-list', name: 'От лучшего к худшему', version: '0.1.0', flagship: true, description: 'Распредели варианты по уровням от S до D.', pool: { deckKind: 'prompt', placeholderBlock: 'tier' } },
  { id: 'over-under', name: 'Больше или меньше?', version: '0.1.0', flagship: true, description: 'Угадай, больше или меньше предложенного числа верный ответ.', pool: { deckKind: 'quiz', placeholderBlock: 'guess', answerColumns: ['correct', 'answer'] } },
  { id: 'categories', name: 'Слова на букву', version: '0.1.0', flagship: true, description: 'Придумай слова на одну букву и избегай совпадений.', pool: { deckKind: 'prompt', placeholderBlock: 'categories' } },
  { id: 'survey', name: 'Самый популярный ответ', version: '0.1.0', flagship: true, description: 'Угадай самые популярные ответы на вопрос опроса.', pool: { deckKind: 'quiz', placeholderBlock: 'survey', answerColumns: ['answers', 'board'] } },
  { id: 'spectrum', name: 'Шкала мнений', version: '0.1.0', flagship: true, description: 'Отметь свой ответ на шкале и попробуй попасть в общий выбор.', pool: { deckKind: 'generic', placeholderBlock: 'spectrum' } },
  { id: 'wager', name: 'Викторина со ставками', version: '0.1.0', flagship: true, description: 'Ставь очки на ответ. Верный ответ приносит очки, ошибка списывает ставку.', pool: { deckKind: 'quiz', placeholderBlock: 'wager', answerColumns: ['correct', 'answer'] } },
  { id: 'story-chain', name: 'История по кругу', version: '0.1.0', flagship: true, description: 'Добавляй фразы по очереди и прочитай общую историю.' },
  { id: 'doodle-chain', name: 'Рисованный телефон', version: '0.1.0', flagship: true, description: 'Рисуй по описанию, угадывай рисунки и сравни итог с началом.' },
  { id: 'wavelength', name: 'Точка на шкале', version: '0.1.0', flagship: true, description: 'Дай подсказку, чтобы другие нашли нужную точку на шкале.' },
  { id: 'bingo', name: 'Бинго', version: '0.1.0', flagship: true, description: 'Отмечай выпавшие пункты и собери линию раньше остальных.' },
  { id: 'call-it', name: 'Ваш прогноз', version: '0.1.0', flagship: true, description: 'Сделай прогноз до события и получи очки за точное предсказание.' },
  { id: 'retro-arcade', name: 'Ретроаркада', version: '0.1.0', flagship: true, description: 'Загрузи ROM-файл и играй с телефона как с геймпада.' },
  { id: 'pit-party', name: 'Картинг: Гран-при', version: '0.1.0', flagship: true, description: 'Управляй картом с телефона и соревнуйся на треке.' },
  { id: 'custom', name: 'Своя игра', version: '0.1.0', flagship: false, description: 'Собери свою игру из викторин, рисунков и других раундов.' },
]

/** The first-party ready-to-play games ("Games From Doot"). */
export const flagshipGames = gameCatalog.filter((g) => g.flagship)
/** The editor templates / building-block types (everything else). */
export const templateGames = gameCatalog.filter((g) => !g.flagship)

const ids = new Set(gameCatalog.map((g) => g.id))

export function isKnownPlugin(id: string): boolean {
  return ids.has(id)
}

/**
 * Per-block-kind answer fields to overwrite when serving a saved config to a
 * non-owner, so the answer-withholding invariant holds at the API boundary too
 * (mirrors each block's `redactContent`). Server-safe (data only). A test
 * (`catalog.test.ts`) asserts every block with an `answerOf` is listed here, so
 * a new answer-bearing block can't silently leak through the API.
 */
export const REDACTION_RULES: Record<string, Record<string, unknown>> = {
  // `correct` is the answer index; `revealImage` is the "answer in context" picture
  // shown only at reveal, so both are withheld until then (delivered via the reveal
  // summary). The question `image` and the options stay (they're shown during play).
  guess: { correct: -1, correctChoices: undefined, revealImage: '' },
  // Type-the-answer trivia: the accepted answers are the key; blank them before
  // serving a saved answer-based game to a non-owner.
  answer: { answers: [] },
  anagram: { word: '', answers: [] },
  // Survey (Family Feud): the ranked board is the answer key; blank it for non-owners.
  survey: { answers: [] },
  // Wager: the correct option is the key; strip it for non-owners (like guess).
  wager: { correct: -1 },
  buzzer: { correct: -1 },
  // Fib Finder's truth is the answer key: strip it (and any derived options)
  // before serving a saved fibvote-based game to a non-owner.
  fibvote: { truth: '', options: [] },
  // Ballpark's true number is the answer key: null it before serving to a non-owner.
  ballpark: { answer: null },
  // Faker's secret word is delivered privately per-player; strip it from the public
  // config so a non-owner (or a spectator) never reads the word from a saved game.
  faker: { word: '' },
  // Wavelength's secret target is delivered privately to the clue-giver; strip it
  // from the public config so a non-owner never reads it from a saved game.
  wavelength: { target: -1 },
  // Quiz or Die's trivia keys (per-question correct index) + finale "belongs"
  // flags live in the cellar block content: blank the answer-bearing arrays so a
  // non-owner viewing a saved game can't read the answers.
  cellar: { questions: [], finalCats: [] },
}

// ── Deck redaction (data-only, server-safe) ─────────────────────────────────
// A round can bind a content field to a content deck's column (mode-1 bindings).
// If that field is an answer key (named in REDACTION_RULES for its block), the bound
// deck COLUMN holds the answer and must be stripped before a non-owner sees the saved
// config, exactly like the round's own answer field. Mirrors `redactContent`/the round
// rules; a catalog test covers it. (Mode-2 typed pools are phase 2.)
interface RedactRound {
  block: string
  bindings?: Record<string, { deck: string; column: string }>
}
interface RedactInlineDeck {
  columns: unknown[]
  rows: Array<Record<string, unknown>>
  kind?: string
}
type RedactDeckUse = { inline: RedactInlineDeck } | { ref: string; version?: number }

/** Return a copy of `decks` with every answer-bearing column nulled for a non-owner:
 *  columns a round BINDS to an answer field (mode 1), plus the columns a typed POOL deck
 *  (the reserved `pool` key) exposes as answers (named by the game's `contentPool.answerColumns`,
 *  surfaced here via the catalog entry's `pool.answerColumns`). Pure; leaves non-secret
 *  columns + references untouched. `pluginId` enables the pool-deck redaction. */
export function redactDecks(
  rounds: RedactRound[],
  decks: Record<string, RedactDeckUse> | undefined,
  pluginId?: string,
): Record<string, RedactDeckUse> | undefined {
  if (!decks) return decks
  const secret = new Map<string, Set<string>>() // deckId -> secret columns
  for (const r of rounds) {
    const rule = REDACTION_RULES[r.block]
    if (!rule || !r.bindings) continue
    for (const [fieldPath, ref] of Object.entries(r.bindings)) {
      const leaf = fieldPath.split('.').pop() ?? fieldPath
      if (leaf in rule) {
        if (!secret.has(ref.deck)) secret.set(ref.deck, new Set())
        secret.get(ref.deck)!.add(ref.column)
      }
    }
  }
  // A typed-pool game attaches its answer-bearing deck under the reserved `pool` key, not
  // via round bindings, so withhold its answer columns by the game's declared list.
  const poolAnswers = pluginId ? gameCatalog.find((g) => g.id === pluginId)?.pool?.answerColumns : undefined
  if (poolAnswers?.length && decks.pool) {
    if (!secret.has('pool')) secret.set('pool', new Set())
    for (const c of poolAnswers) secret.get('pool')!.add(c)
  }
  if (secret.size === 0) return decks
  const out: Record<string, RedactDeckUse> = {}
  for (const [id, use] of Object.entries(decks)) {
    const cols = secret.get(id)
    if (!cols || !('inline' in use)) {
      out[id] = use
      continue
    }
    out[id] = {
      ...use,
      inline: {
        ...use.inline,
        rows: use.inline.rows.map((row) => {
          const r: Record<string, unknown> = { ...row }
          for (const c of cols) if (c in r) r[c] = null
          return r
        }),
      },
    }
  }
  return out
}
