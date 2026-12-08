/**
 * Quip Clash, the first flagship and the proof of the two-phase loop: a prompt
 * (quip) round collects everyone's free-text answer, then a derived vote round
 * shows the anonymized, shuffled answers for the room to judge. Authors score by
 * vote share; the final round is doubled. Each play draws a fresh set of prompts
 * from a large pool (`buildConfig`), so no two rooms get the same game.
 *
 * It is pure composition, [quip, vote, quip, vote, ...], with no custom views.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { quipBlock } from '../../blocks/quip/block'
import { voteBlock } from '../../blocks/vote/block'
import { promptFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

/** A pool of fill-the-blank prompts. The "___" is where players write. */
const PROMPT_POOL: string[] = [
  "Худшее название для круизного лайнера: ___",
  "Что лучше не кричать в полной тишине: ___",
  "Настоящая причина вымирания динозавров: ___",
  "Ужасный слоган стоматологии: ___",
  "Что можно найти в мусорном ведре супергероя: ___",
  "Самая бесполезная суперспособность: ___",
  "Что страшно услышать от пилота: ___",
  "Новый талисман для рекламы хлопьев: ___",
  "Вкус зубной пасты, который не пустили в продажу: ___",
  "Худший совет молодым родителям: ___",
  "Самый неуместный подарок начальнику: ___",
  "Худшая кличка для сторожевого пса: ___",
  "Секретный ингредиент бабушкиного супа: ___",
  "Самая неудачная отговорка, чтобы не идти на работу: ___",
  "По чему инопланетяне будут судить о человечестве: ___",
  "Худшая находка в сундуке с сокровищами: ___",
  "Заклинание, которому не учат в школе магии: ___",
  "Самая неудачная тема для свадьбы: ___",
  "Дурацкая коронная фраза робота: ___",
  "Зачем на самом деле построили пирамиды: ___",
  "Неудачное название для духов: ___",
  "Самая тревожная фраза хирурга: ___",
  "Мероприятие, которому точно не нужен талисман: ___",
  "Что не стоит шептать спящему коту: ___",
  "Имя, которым ребёнок вам точно не будет благодарен: ___",
  "Вид спорта, который не взяли на Олимпиаду: ___",
  "Почему на самом деле остановился лифт: ___",
  "Самый неудачный талисман для больницы: ___",
  "Худшее предсказание в печенье: ___",
  "Самая подозрительная вещь на барахолке: ___",
  "Ужасная тема для школьной дискотеки: ___",
  "Самое тревожное объявление в аэропорту: ___",
]

const ROUNDS_PER_GAME = 3

/** Deliberately bland throwaway answers for a player who runs out of time, so the
 *  vote gallery has no gap and nobody is stuck at zero. The safety answer scores at
 *  half, so it never out-earns a real joke. Quiplash's "Safety Quip". */
const SAFETY_QUIPS: string[] = [
  "Воздержусь от ответа",
  "Неловкое молчание",
  "Все мысли куда-то делись",
  "Без комментариев",
  "Э-э… пропускаю",
  "Собака съела мой ответ",
]

/** Build one quip+vote pair for a prompt. The vote round derives from the quip. */
function pair(prompt: string): RoundInstance[] {
  return [
    { block: 'quip', content: { prompt, placeholder: '', maxLength: 80, timer: 60, safetyAnswers: SAFETY_QUIPS } },
    // The vote round derives its options from the quip round (the previous round,
    // which is `from`'s default), so no `from` needed here.
    { block: 'vote', content: { prompt: "Какой ответ самый смешной?", options: [], mode: 'field', timer: 30 } },
  ]
}

function deckFrom(prompts: string[]): RoundInstance[] {
  return prompts.flatMap(pair)
}

/** The built-in pool as deck rows; a creator Prompt Deck overrides these. */
const DEFAULT_ROWS = PROMPT_POOL.map((prompt) => ({ prompt }))

export const quipClash = defineGame({
  manifest: {
    id: 'quip-clash',
    name: 'Битва шуток',
    version: '0.1.0',
    description: 'Придумайте смешные ответы на задания и проголосуйте за лучшую шутку.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [quipBlock, voteBlock],
  // A small fixed deck for the editor preview / fallback.
  defaultConfig: { title: 'Битва шуток', rounds: deckFrom(PROMPT_POOL.slice(0, ROUNDS_PER_GAME)) },
  // The pool is deck-feedable: a creator can attach a Prompt Deck to play their own
  // prompts instead of PROMPT_POOL (see docs/decks-roadmap.md).
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'prompt', fromRow: promptFromRow },
  // Each play: shuffle the rows (built-in pool, or a creator deck via opts.rows) by the
  // room code and take a fresh set. The host can pick how many to play (opts.rounds).
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Битва шуток', rounds: seededShuffle(`quip:${seed}`)(rows).slice(0, n).flatMap((r) => pair(String(r.prompt))) }
  },
  roundOptions: { min: 1, max: 8, default: ROUNDS_PER_GAME, label: "Задания" },
})
