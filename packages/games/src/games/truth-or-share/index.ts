/**
 * Truth or Share, the directed/spotlight "Game From Doot" (the owner's headline
 * idea). Each turn the spotlight rotates to a picker, who puts another player on
 * the spot with a prompt; the target answers in text (or passes, no penalty); the
 * room reacts; and the picker earns a cut of the reactions, so the optimal play is
 * to be entertaining, not cruel. The host vets each answer before it hits the big
 * screen (a moderation gate), and a spice tier is chosen in the lobby. Consent is a
 * feature: passing is always free.
 *
 * This is a CUSTOM-FLOW game: it ships a custom Host + Player that drive the
 * spotlight over the relay's custom channels (the proven Circuit Cypher transport),
 * with the parked `spotlight` round giving the engine a round to sit on. All the
 * scoring is the pure, tested logic in `truthshare.ts`.
 *
 * v1 is TEXT answers only; sharing a photo over the ephemeral relay (with a TTL and
 * the same host moderation gate) is a planned follow-up.
 */
import { defineGame } from '@doot-games/sdk'
import { spotlightBlock } from '../../blocks/spotlight/block'
import { spotlightRowFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'
import TruthOrShareHost from './Host.vue'
import TruthOrSharePlayer from './Player.vue'

// TRUTH prompts: answered in words. SHARE prompts: answered with a photo (snapped
// or from the camera roll). Each turn the target picks which kind to do; the picker
// then supplies the prompt. All brand-free.

/** Mild truth questions: juicy but safe for mixed company. */
const TRUTH_MILD: string[] = [
  "Что самое неловкое вы делали, чтобы понравиться человеку?",
  "По какой мелочи вы про себя судите о людях?",
  "Как прошло ваше самое неудачное свидание?",
  "Какую безобидную ложь вы повторяете так часто, что почти в неё верите?",
  "Какой период своей жизни вам сейчас вспоминать неловко?",
  "Какой у вас самый необъяснимый страх? Откуда он взялся?",
  "Какую песню или передачу вам неловко любить, но вы всё равно её обожаете?",
  "Как вы однажды отомстили кому-то из-за пустяка?",
  "Какой самый неудачный подарок вы дарили или получали?",
  "Какую детскую привычку вы сохранили до сих пор?",
  "Какой слух ходил о вас? Правда это или нет?",
  "Когда вы в последний раз плакали навзрыд? Что случилось?",
]
/** Spicy truth questions: high stakes among friends. The pass is always free. */
const TRUTH_SPICY: string[] = [
  "Что самое неловкое сейчас есть у вас в истории поиска или просмотров?",
  "О ком из игроков вы думали чаще, чем этот человек предполагает?",
  "Что самое серьёзное вы скрывали от кого-то из игроков?",
  "По какой самой мелкой причине вы перестали отвечать человеку или отписались от него?",
  "Что вы однажды подсмотрели или подслушали и что узнали?",
  "На какую покупку вам неловко было потратить столько денег?",
  "Чей телефон из присутствующих вам меньше всего хотелось бы получить на руки? Почему?",
  "Когда вас едва не поймали за занятием, о котором лучше было молчать?",
  "Пусть остальные выберут тему: бывший партнёр, симпатия или соперник. Расскажите историю.",
  "Каким своим секретом вы готовы поделиться прямо сейчас?",
  "Какую отговорку вы недавно придумали, чтобы отменить планы?",
  "Какое самое смелое сообщение вы отправляли? Чем всё закончилось?",
]
/** Mild photo-share prompts: snap it now or pull it from the camera roll. */
const SHARE_MILD: string[] = [
  "Покажите последнее фото, которое вы сделали.",
  "Пусть задающий выберет цвет. Покажите предмет такого цвета рядом с вами.",
  "Покажите обои на своём телефоне.",
  "Покажите самое старое фото в галерее.",
  "Пусть игроки выберут: питомец, еда или пейзаж. Покажите лучшее недавнее фото на эту тему.",
  "Покажите скриншот с самым часто используемым эмодзи.",
  "Покажите последний скриншот.",
  "Покажите экранное время или число шагов за сегодня.",
  "Сфотографируйте своё выражение лица прямо сейчас.",
  "Пусть задающий назовёт число от 1 до 9. Покажите фото под этим номером с начала галереи.",
  "Покажите последнее фото еды на телефоне.",
  "Покажите последний сохранённый мем.",
]
/** Spicy photo-share prompts: the picker or the room usually chooses what gets
 *  revealed, so nobody can pre-curate it. The pass is always free. */
const SHARE_SPICY: string[] = [
  "Пусть задающий назовёт слово. Найдите его в переписке и покажите первый результат, если готовы.",
  "Пусть игроки выберут контакт. Покажите последнее сообщение этому человеку, если готовы.",
  "Покажите последнее фото из галереи, которое готовы показать всем.",
  "Пусть задающий назовёт приложение. Покажите последнее уведомление от него или экран приложения.",
  "Покажите последний поисковый запрос, если готовы.",
  "Пусть задающий выберет: переписка, галерея или заметки. Покажите последнюю запись, которой готовы поделиться.",
  "Покажите последнее фото, отправленное человеку, с которым вы чаще всего переписываетесь.",
  "Пусть игроки выберут эмодзи. Покажите недавнее сообщение с ним, если готовы.",
  "Покажите самую прослушиваемую песню и любимого исполнителя.",
  "Пусть задающий назовёт букву. Покажите имя первого контакта на эту букву, если готовы.",
  "Покажите свою последнюю покупку в интернете.",
  "Покажите экранное время и приложение, которым пользуетесь чаще всего.",
]

const TURNS = 5

/** The four built-in pools as flat, tagged deck rows; a creator deck (a `prompt` column,
 *  plus optional `kind` = truth/share and `tier` = mild/spicy columns) overrides them. */
const DEFAULT_ROWS = [
  ...TRUTH_MILD.map((prompt) => ({ kind: 'truth', tier: 'mild', prompt })),
  ...TRUTH_SPICY.map((prompt) => ({ kind: 'truth', tier: 'spicy', prompt })),
  ...SHARE_MILD.map((prompt) => ({ kind: 'share', tier: 'mild', prompt })),
  ...SHARE_SPICY.map((prompt) => ({ kind: 'share', tier: 'spicy', prompt })),
]

/** Partition tagged rows back into the four prompt arrays. An empty quadrant (a creator
 *  deck that, say, has only truths) falls back to the built-in pool for that quadrant, so
 *  every Truth/Share x mild/spicy combination always has prompts to deal. */
function partition(rows: Array<Record<string, string | number>>) {
  const tm: string[] = []
  const ts: string[] = []
  const sm: string[] = []
  const ss: string[] = []
  for (const r of rows) {
    const prompt = String(r.prompt)
    const spicy = String(r.tier) === 'spicy'
    if (String(r.kind) === 'share') (spicy ? ss : sm).push(prompt)
    else (spicy ? ts : tm).push(prompt)
  }
  return {
    truthsMild: tm.length ? tm : TRUTH_MILD,
    truthsSpicy: ts.length ? ts : TRUTH_SPICY,
    sharesMild: sm.length ? sm : SHARE_MILD,
    sharesSpicy: ss.length ? ss : SHARE_SPICY,
  }
}

export const truthOrShare = defineGame({
  manifest: {
    id: 'truth-or-share',
    name: 'Правда или фото',
    version: '0.1.0',
    description: 'Выберите игрока. Он может ответить вслух, показать фото или пропустить ход.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [spotlightBlock],
  components: { Host: TruthOrShareHost, Player: TruthOrSharePlayer },
  defaultConfig: {
    title: 'Правда или фото',
    rounds: [
      {
        block: 'spotlight',
        content: { tier: 'mild', turns: TURNS, truthsMild: TRUTH_MILD, truthsSpicy: TRUTH_SPICY, sharesMild: SHARE_MILD, sharesSpicy: SHARE_SPICY },
      },
    ],
  },
  // Deck-feedable (multi-pool): a creator can attach a prompt deck with optional `kind`
  // (truth/share) + `tier` (mild/spicy) columns; buildConfig partitions its rows into the
  // four pools. No answer key (nothing is withheld at this layer).
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'prompt', fromRow: spotlightRowFromRow },
  // Shuffle the (built-in, or a creator deck's partitioned) prompts by room so the dealt
  // order differs session to session. Seeded, so it stays reconnect-stable for a given room.
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const p = partition(opts?.rows?.length ? opts.rows : DEFAULT_ROWS)
    return {
      title: 'Правда или фото',
      rounds: [
        {
          block: 'spotlight',
          content: {
            tier: 'mild',
            turns: Math.max(1, Math.min(opts?.rounds ?? TURNS, 40)),
            truthsMild: seededShuffle(`tos:tm:${seed}`)(p.truthsMild),
            truthsSpicy: seededShuffle(`tos:ts:${seed}`)(p.truthsSpicy),
            sharesMild: seededShuffle(`tos:sm:${seed}`)(p.sharesMild),
            sharesSpicy: seededShuffle(`tos:ss:${seed}`)(p.sharesSpicy),
          },
        },
      ],
    }
  },
  roundOptions: { min: 3, max: 20, default: TURNS, label: "Ходы" },
})
