/**
 * Anonymous Mad Libs, the second flagship: players fill a story's blanks (by part
 * of speech, blind to the sentence), then the completed stories are revealed and
 * the room votes the funniest. Pure composition, [fill, vote, ...]; the vote
 * round derives its options from the fill round via the fill block's toVoteText.
 * A fresh set of stories is drawn from a pool each play (buildConfig).
 */
import { defineGame } from '@doot-games/sdk'
import type { RoundInstance } from '@doot-games/sdk'
import { fillBlock } from '../../blocks/fill/block'
import { voteBlock } from '../../blocks/vote/block'
import { storyFromRow } from '../../runtime/decks'
import { seededShuffle } from '../../runtime/derive'

interface Story {
  template: string
  blanks: Array<{ id: string; label: string }>
}

/** Story templates. `{id}` placeholders match the blank ids. */
const STORY_POOL: Story[] = [
  {
    template: "Срочная новость. Место происшествия: {place}. Свидетели сообщают: «{adj} {animal} собирается {verbing}!» Из толпы доносится: «{exclaim}!»",
    blanks: [
      { id: 'adj', label: "Прилагательное" },
      { id: 'animal', label: "Животное" },
      { id: 'verbing', label: "Действие (глагол в неопределённой форме)" },
      { id: 'place', label: "Место" },
      { id: 'exclaim', label: "Короткое восклицание" },
    ],
  },
  {
    template: "Мой профиль для знакомств. Хобби: {activity}. Любимое блюдо: {food}. Мечтаю {verbing}. В доме главное — {noun}. Напиши, если умеешь {verb}.",
    blanks: [
      { id: 'activity', label: "Занятие" },
      { id: 'food', label: "Блюдо" },
      { id: 'verbing', label: "Действие (глагол в неопределённой форме)" },
      { id: 'noun', label: "Существительное" },
      { id: 'verb', label: "Глагол в неопределённой форме" },
    ],
  },
  {
    template: "Рецепт дня. Число порций: {number}. Главное блюдо: {food}. Секретный ингредиент: {noun}. На гарнир — {adj} {animal}. Критерий готовности: {adj2}.",
    blanks: [
      { id: 'number', label: "Число" },
      { id: 'food', label: "Блюдо" },
      { id: 'noun', label: "Существительное" },
      { id: 'adj', label: "Прилагательное" },
      { id: 'animal', label: "Животное" },
      { id: 'adj2', label: "Прилагательное" },
    ],
  },
  {
    template: "Вечерние новости: {profession} {verbs}. Причина происшествия — {adj} {noun}. В финале герой {verbs2}. Транспорт: {vehicle}.",
    blanks: [
      { id: 'profession', label: "Профессия" },
      { id: 'verbs', label: "Глагол в форме «он / она что делает?»" },
      { id: 'adj', label: "Прилагательное" },
      { id: 'noun', label: "Существительное" },
      { id: 'verbs2', label: "Глагол в форме «он / она что делает?»" },
      { id: 'vehicle', label: "Транспорт" },
    ],
  },
  {
    template: "Дорогой дневник! Кто был со мной: {relative}. Чему научились: {verb}. Что пригодилось: {noun}. Два слова об итоге: {adj} и {adj2}.",
    blanks: [
      { id: 'relative', label: "Член семьи" },
      { id: 'verb', label: "Глагол в неопределённой форме" },
      { id: 'noun', label: "Существительное" },
      { id: 'adj', label: "Прилагательное" },
      { id: 'adj2', label: "Прилагательное" },
    ],
  },
  {
    template: "Новинка «{brand}»! На что жалуются покупатели: {plural}. Курс: {number} дней. Задача: {verb}. Зона применения: {bodypart}. Отзыв одним словом: {adj}!",
    blanks: [
      { id: 'plural', label: "Существительное во множественном числе" },
      { id: 'brand', label: "Вымышленная марка" },
      { id: 'adj', label: "Прилагательное" },
      { id: 'verb', label: "Глагол в неопределённой форме" },
      { id: 'bodypart', label: "Часть тела" },
      { id: 'number', label: "Число" },
    ],
  },
  {
    template: "В далёкой галактике капитан {name} встретил противника по прозвищу «{adj} {animal}». Снаряжение: {noun}. Топливо: {liquid}.",
    blanks: [
      { id: 'name', label: "Имя" },
      { id: 'adj', label: "Прилагательное" },
      { id: 'animal', label: "Животное" },
      { id: 'noun', label: "Существительное" },
      { id: 'liquid', label: "Жидкость" },
    ],
  },
  {
    template: "Мой новый бестселлер: «{number} привычек». Для кого эта книга: {plural}. Стиль автора: {adj}. До завтрака надо {verb}, а вот {verb2} запрещено.",
    blanks: [
      { id: 'number', label: "Число" },
      { id: 'adj', label: "Прилагательное" },
      { id: 'plural', label: "Группа людей (во множественном числе)" },
      { id: 'verb', label: "Глагол в неопределённой форме" },
      { id: 'verb2', label: "Глагол в неопределённой форме" },
    ],
  },
  {
    template: "Экскурсия начинается! Слева {adj} памятник. Герой памятника: {animal}. Что он пытается сделать: {verbing}. Реквизит: {noun}. Надпись «Кормить запрещено» предназначена для группы «{plural}».",
    blanks: [
      { id: 'adj', label: "Прилагательное" },
      { id: 'animal', label: "Животное" },
      { id: 'verbing', label: "Действие (глагол в неопределённой форме)" },
      { id: 'noun', label: "Существительное" },
      { id: 'plural', label: "Существительное во множественном числе" },
    ],
  },
  {
    template: "Самый неудачный супергерой — {name}. Что он превращает: {noun}. Что получается: {adj} {noun2}. Чтобы сила сработала, надо {verbing}.",
    blanks: [
      { id: 'name', label: "Имя супергероя" },
      { id: 'noun', label: "Существительное" },
      { id: 'adj', label: "Прилагательное" },
      { id: 'noun2', label: "Существительное" },
      { id: 'verbing', label: "Действие (глагол в неопределённой форме)" },
    ],
  },
]

const ROUNDS_PER_GAME = 3

/** Pre-written full stories for a player who runs out of time, so the gallery has
 *  no gap and nobody is stuck at zero (scored at half, so they never out-win a real
 *  one). Generic enough to land under any of the templates. */
const SAFETY_STORIES: string[] = [
  'Времени не хватило. Представьте, что тут было что-то очень неловкое.',
  'Ответ был шедевром. Теперь его можно только вообразить.',
  'Собака съела мою историю.',
  'Ошибка 404: гениальный ответ не найден.',
  'Я растерялся и ничего не написал. Вот это «ничего».',
]

function pair(story: Story): RoundInstance[] {
  return [
    {
      block: 'fill',
      content: {
        subject: '',
        prompt: "Заполните пропуски. Саму историю увидите позже!",
        template: story.template,
        blanks: story.blanks,
        maxLength: 30,
        timer: 75,
        safetyAnswers: SAFETY_STORIES,
      },
    },
    { block: 'vote', content: { prompt: "Выберите самую смешную историю", options: [], mode: 'field', timer: 30 } },
  ]
}

function deckFrom(stories: Story[]): RoundInstance[] {
  return stories.flatMap(pair)
}

/** Readable part-of-speech hints for derived blanks (a creator deck of bare templates
 *  carries only `{token}`s, not labels). Falls back to spacing the token itself. */
const BLANK_HINTS: Record<string, string> = {
  adj: 'an adjective', adjective: 'an adjective', noun: 'a noun', verb: 'a verb',
  verbing: 'a verb ending in -ing', verbs: 'a verb (he/she ___s)', animal: 'an animal',
  place: 'a place', food: 'a food', drink: 'a drink', liquid: 'a liquid', number: 'a number',
  name: 'имя', plural: 'существительное во множественном числе', exclaim: 'короткое восклицание', bodypart: 'часть тела',
  relative: 'a family member', profession: 'a job', job: 'a job', vehicle: 'a vehicle',
  brand: 'a made-up brand name', activity: 'an activity', color: 'a color', emotion: 'an emotion',
  celebrity: 'a famous person', city: 'a city', country: 'a country',
}

function cap(s: string): string {
  return s ? s[0]!.toUpperCase() + s.slice(1) : s
}

/** A readable label for a derived blank id (e.g. `adj2` -> "An adjective"). */
function labelFor(id: string): string {
  const key = id.toLowerCase().replace(/[0-9]+$/, '')
  const hint = BLANK_HINTS[id.toLowerCase()] ?? BLANK_HINTS[key]
  return cap(hint ?? id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' '))
}

/** Derive ordered, de-duplicated blanks from a template's `{token}` placeholders. */
function deriveBlanks(template: string): Story['blanks'] {
  const out: Story['blanks'] = []
  const seen = new Set<string>()
  for (const m of template.matchAll(/\{([^}]+)\}/g)) {
    const id = m[1]!.trim()
    if (id && !seen.has(id)) {
      seen.add(id)
      out.push({ id, label: labelFor(id) })
    }
  }
  return out
}

/** The built-in pool as flat deck rows: the template plus its rich labels as a JSON
 *  `blanks` column (so the built-in content is reproduced byte-for-byte). A creator deck
 *  of bare `template` rows omits `blanks`, and the game derives them from the tokens. */
const DEFAULT_ROWS = STORY_POOL.map((s) => ({ template: s.template, blanks: JSON.stringify(s.blanks) }))
function rowToStory(r: Record<string, string | number>): Story {
  const template = String(r.template)
  if (typeof r.blanks === 'string' && r.blanks.trim()) {
    try {
      return { template, blanks: JSON.parse(r.blanks) }
    } catch {
      /* fall through to derived blanks */
    }
  }
  return { template, blanks: deriveBlanks(template) }
}

export const madLibs = defineGame({
  manifest: {
    id: 'mad-libs',
    name: 'Истории с пропусками',
    version: '0.1.0',
    description: 'Вставьте слова в историю и проголосуйте за самый смешной результат.',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 3,
    flagship: true,
  },
  blocks: [fillBlock, voteBlock],
  defaultConfig: { title: 'Истории с пропусками', rounds: deckFrom(STORY_POOL.slice(0, ROUNDS_PER_GAME)) },
  // Deck-feedable: a creator can attach a deck (a `template` column with `{token}` blanks)
  // to play their own stories. No answer column (it is voted, not scored against a key).
  contentPool: { defaultRows: DEFAULT_ROWS, deckKind: 'generic', fromRow: storyFromRow },
  buildConfig: (seed: string, opts?: { rounds?: number; rows?: Array<Record<string, string | number>> }) => {
    const rows = opts?.rows?.length ? opts.rows : DEFAULT_ROWS
    const n = Math.max(1, Math.min(opts?.rounds ?? ROUNDS_PER_GAME, rows.length))
    return { title: 'Истории с пропусками', rounds: deckFrom(seededShuffle(`madlibs:${seed}`)(rows).slice(0, n).map(rowToStory)) }
  },
  roundOptions: { min: 1, max: 6, default: ROUNDS_PER_GAME, label: "Истории" },
})
