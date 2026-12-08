/**
 * Open Mic, a standup-comedy "Game From Doot": players write a one-liner to a
 * comedy premise, then a robot comic performs each bit on a 3D brick-wall club
 * stage (TTS) before the room votes for the funniest. It is an ordinary
 * `[quip, vote, ...]` composition (the same two-phase spine as Quip Clash, so all
 * the engine withholding/derive/scoring is reused) with a CUSTOM Host that runs the
 * comedy show; the generic player still drives the phones (write a bit, then vote).
 *
 * Each play draws fresh premises from a large pool (`buildConfig`, seeded by the
 * room code) so no two rooms get the same set.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { quipBlock } from '../../blocks/quip/block'
import { voteBlock } from '../../blocks/vote/block'
import { promptFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'
import OpenMicHost from './Host.vue'

/** Comedy premises: write a punchy one-liner, the robot reads it deadpan. */
const PREMISE_POOL: string[] = [
  "Придумайте короткую шутку про понедельник.",
  "Пошутите так, чтобы робот покатился со смеху.",
  "Самый вредный совет о свиданиях в одной фразе.",
  "Придумайте шутку про работу из дома.",
  "Как начать стендап в городке с одним светофором?",
  "Придумайте шутку, смешную только в три часа ночи.",
  "Высмейте рабочие совещания в одной строке.",
  "Придумайте шутку про заряд телефона.",
  "Пошутите про котов, которые что-то замышляют.",
  "Придумайте концовку для шутки без начала.",
  "Придумайте ироничную надпись для мотивационного плаката.",
  "Пошутите про спортзал, в который вечно не доходите.",
  "Объясните, почему еда в самолёте такая особенная. Только смешно.",
  "Придумайте шутку о взрослой жизни.",
  "Пошутите о будущем так, чтобы стало немного страшно.",
  "Придумайте шутку про кофе.",
  "Худшее начало свадебного тоста.",
  "Пошутите про ваш общий чат.",
  "Придумайте шутку про понедельник для роботов.",
  "Вежливо подколите ведущего одной фразой.",
  "Придумайте шутку про ожидание в очереди.",
  "Пошутите про навигатор, который в вас разочаровался.",
  "Придумайте шутку про вчерашнюю еду в холодильнике.",
  "Пошутите про эскалатор, который при поломке превращается в лестницу.",
  "Придумайте шутку про историю поиска.",
  "Пошутите про групповую работу, которую выполняет один человек.",
  "Расскажите о переговорах с будильником.",
  "Придумайте шутку про носок, который так и не нашёл пару.",
]

const ROUNDS_PER_GAME = 3

/** Build one make+perform-vote pair for a premise. The vote derives from the quip. */
function pair(premise: string): RoundInstance[] {
  return [
    {
      block: 'quip',
      content: {
        prompt: premise,
        placeholder: 'Your bit...',
        maxLength: 140,
        timer: 75,
      },
    },
    // The custom OpenMicHost performs each bit on the comedy stage, so the vote
    // block does not need its own `perform` flag here.
    { block: 'vote', content: { prompt: 'Funniest bit wins', options: [], mode: 'field', timer: 30 } },
  ]
}

function deckFrom(premises: string[]): RoundInstance[] {
  return premises.flatMap(pair)
}

/** The built-in pool as deck rows; a creator Prompt Deck overrides these. */
const DEFAULT_ROWS = PREMISE_POOL.map((prompt) => ({ prompt }))

export const openMic = defineGame({
  manifest: {
    id: 'open-mic',
    name: 'Открытый микрофон',
    version: '0.1.0',
    description: 'Напишите короткую шутку. Робот прочитает ответы, а игроки выберут самый смешной.',
    author: 'Doot',
    capabilities: ['timer', 'music'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [quipBlock, voteBlock],
  components: { Host: OpenMicHost },
  defaultConfig: { title: 'Открытый микрофон', rounds: deckFrom(PREMISE_POOL.slice(0, ROUNDS_PER_GAME)) },
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'prompt', fromRow: promptFromRow },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Открытый микрофон', rounds: deckFrom(seededShuffle(`openmic:${seed}`)(rows).slice(0, n).map((r) => String(r.prompt))) }
  },
  roundOptions: { min: 1, max: 8, default: ROUNDS_PER_GAME, label: 'Premises' },
})
