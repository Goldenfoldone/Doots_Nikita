/**
 * Split the Room, the third flagship and the inverted-objective game: each player
 * completes a dividing "Would you...?" dilemma, then the room votes YES/NO on every
 * (anonymized) scenario, and authors score on how close their scenario splits the
 * room to 50/50. You don't want to be liked or right, you want to divide.
 *
 * Composition: [fill (complete the dilemma), split (vote + closeness score)] pairs.
 * The split round derives its scenarios from the fill round (via the fill block's
 * toVoteText + DeriveSource.render). A fresh set of frames is drawn each play.
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { fillBlock } from '../../blocks/fill/block'
import { splitBlock } from '../../blocks/split/block'
import { frameFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

/** Dividing frames; `{x}` is the blank the player completes to split the room. */
const FRAME_POOL: string[] = [
  "Согласитесь {x} за миллион рублей?",
  "Откажетесь навсегда от «{x}», если вам больше не придётся платить налоги?",
  "Бывает ли нормально {x}?",
  "Согласитесь всегда {x}, чтобы больше ни разу не смотреть в телефон?",
  "Стоит ли запретить {x} законом?",
  "Согласитесь {x} при начальнике за сто тысяч рублей?",
  "Доверились бы другу, который {x}?",
  "Съели бы вы {x}, если незнакомец предложит пять тысяч рублей?",
  "На первом свидании «{x}» — повод больше не встречаться?",
  "Согласитесь {x}, чтобы немедленно выиграть эту игру?",
  "Показали бы вы «{x}» в общем чате?",
  "Согласитесь {x} каждый день целый год, чтобы раньше уйти на пенсию?",
  "Согласитесь {x}, чтобы больше никогда не стирать одежду?",
  "Согласитесь {x} ради пожизненного запаса любимой еды?",
  "Согласитесь {x}, чтобы больше никогда не мёрзнуть?",
  "Должно ли считаться нормальным {x} на работе?",
  "Согласитесь {x}, чтобы один день читать мысли?",
  "Бывает ли нормально {x} на свадьбе?",
]

const ROUNDS_PER_GAME = 2

/** Ready-made dilemmas for a player who runs out of time, so the vote has no gap
 *  and nobody is at zero (scored at half). Generic "would you" tough calls. */
const SAFETY_DILEMMAS: string[] = [
  "Откажетесь от интернета на год за миллион рублей?",
  "Согласитесь всегда опаздывать на десять минут, если больше никогда не придётся приходить раньше?",
  "Согласитесь читать мысли, если эту способность нельзя выключить?",
  "Будете есть только пиццу, если она никогда не надоест?",
]

function pair(frame: string): RoundInstance[] {
  return [
    {
      block: 'fill',
      content: {
        subject: '',
        prompt: 'Complete the dilemma to divide the room',
        template: frame,
        blanks: [{ id: 'x', label: 'Fill the blank (make it a tough call!)' }],
        maxLength: 60,
        timer: 50,
        showTemplate: true,
        safetyAnswers: SAFETY_DILEMMAS,
      },
    },
    { block: 'split', content: { prompt: 'Would you? Vote yes or no on each', scenarios: [], timer: 40 } },
  ]
}

function deckFrom(frames: string[]): RoundInstance[] {
  return frames.flatMap(pair)
}

/** The built-in pool as flat deck rows; a creator deck (one `frame` column of dividing
 *  dilemmas with an `{x}` blank) overrides these. */
const DEFAULT_ROWS = FRAME_POOL.map((frame) => ({ frame }))

export const splitRoom = defineGame({
  manifest: {
    id: 'split-room',
    name: 'Лагерь «за», лагерь «против»',
    version: '0.1.0',
    description: 'Дополните спорную ситуацию и узнайте, сколько игроков скажут «да», а сколько — «нет».',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [fillBlock, splitBlock],
  defaultConfig: { title: 'Лагерь «за», лагерь «против»', rounds: deckFrom(FRAME_POOL.slice(0, ROUNDS_PER_GAME)) },
  // Deck-feedable: a creator can attach a deck (one `frame` column) to play their own
  // dividing dilemmas. No answer column (the score is how evenly the room splits).
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'prompt', fromRow: frameFromRow },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Лагерь «за», лагерь «против»', rounds: deckFrom(seededShuffle(`split:${seed}`)(rows).slice(0, n).map((r) => String(r.frame))) }
  },
  roundOptions: { min: 1, max: 5, default: ROUNDS_PER_GAME, label: 'Dilemmas' },
})
