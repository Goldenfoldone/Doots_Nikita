/**
 * Guess block, `multiple-choice`. Show a prompt/image and options, with one or more answers marked
 * correct (withheld until reveal). Contributes a leaderboard of correct guesses.
 */
import { isEligible } from '@doot-games/engine'
import { stageCueNames } from '@doot-games/ui'
import {
  type BlockResultsContext,
  type ResultsFragment,
  type RevealContext,
  defineBlock,
  promptText,
  z,
} from '@doot-games/sdk'
import { type GuessAnswer, type GuessInput, correctOptions, isMultipleGuess, matchesAnswer, selectedOptions } from './answers'
import GuessEditor from './GuessEditor.vue'
import GuessHost from './GuessHost.vue'
import GuessPlayer from './GuessPlayer.vue'
import GuessReveal from './GuessReveal.vue'

export const guessOptionSchema = z.object({
  label: z.string().default(''),
  sublabel: z
    .string()
    .optional()
    .describe('Краткое примечание под ответом, например название сериала (необязательно).'),
  image: z.string().optional(),
})

export const guessContentSchema = z.object({
  subject: z.string().default('').describe('Подпись на большом экране, например категория (необязательно).'),
  prompt: promptText('Кто это?'),
  image: z.string().default('').describe('Изображение к вопросу (необязательно).'),
  audio: z
    .string()
    .default('')
    .describe('Ссылка на аудио для большого экрана (необязательно).'),
  timer: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .default(20)
    .describe('Время на ответ в секундах. Выключите таймер, чтобы убрать ограничение.'),
  hideUntilReveal: z
    .boolean()
    .default(true)
    .describe('Скрывать распределение ответов до раскрытия результата. Если выключить, счётчик обновляется при каждом ответе.'),
  options: z.array(guessOptionSchema).min(2).describe('Добавьте минимум два варианта ответа.'),
  /** Correct option index; stripped to -1 in the published content. */
  correct: z.number().int().default(0),
  correctChoices: z.array(z.number().int().nonnegative()).min(2).optional(),
  sounds: z.object({
    reveal: z.enum(stageCueNames).optional(),
    correct: z.enum(stageCueNames).optional(),
    wrong: z.enum(stageCueNames).optional(),
  }).optional(),
  multiple: z.boolean().optional(),
  optionLayout: z
    .enum(['auto', 'grid', 'list'])
    .default('auto')
    .describe('Расположение ответов на большом экране. В режиме «Авто» длинные ответы и картинки идут в один столбец, короткие ответы — в два.'),
  showLetters: z
    .boolean()
    .default(true)
    .describe('Показывать буквы A/B/C/D у ответов. Если выключить, изображения станут крупнее.'),
  revealImage: z
    .string()
    .default('')
    .describe('Изображение, которое заменит картинку вопроса при показе ответа (необязательно).'),
})

export type GuessContent = z.infer<typeof guessContentSchema>
export type { GuessInput } from './answers'

export const guessBlock = defineBlock<GuessContent, GuessInput>({
  kind: 'guess',
  name: 'Викторина',
  scoring: "За каждый верный ответ начисляется балл.",
  contentSchema: guessContentSchema,
  defaultContent: () => ({
    subject: '',
    prompt: 'Кто это?',
    image: '',
    audio: '',
    timer: 20,
    hideUntilReveal: true,
    options: [{ label: 'Вариант А' }, { label: 'Вариант Б' }, { label: 'Вариант В' }, { label: 'Вариант Г' }],
    correct: 0,
    optionLayout: 'auto',
    showLetters: true,
    revealImage: '',
  }),
  defaultTimer: 20,
  timerOf: (c) => c.timer,
  emptyInput: (c) => isMultipleGuess(c) ? { choice: null, choices: [] } : { choice: null },
  isComplete: (c, input) => {
    const selected = selectedOptions(input)
    return selected.length > 0 &&
      (isMultipleGuess(c) || selected.length === 1) &&
      selected.every((index) => Number.isInteger(index) && index >= 0 && index < c.options.length)
  },
  Editor: GuessEditor,
  PlayerInput: GuessPlayer,
  HostDisplay: GuessHost,
  PlayerReveal: GuessReveal,
  // Withhold the answer index AND the reveal picture (it can BE the answer) until
  // the reveal; the question image and the options stay (shown during play).
  redactContent: ({ correctChoices, ...c }) => ({
    ...c,
    correct: -1,
    ...(isMultipleGuess({ ...c, correctChoices }) ? { multiple: true } : {}),
    revealImage: '',
  }),
  answerOf: (c) => c.correctChoices?.length
    ? { correct: c.correct, correctChoices: c.correctChoices }
    : { correct: c.correct },
  // Public per-round reveal so phones can show right/wrong feedback. The correct
  // answer is only meant to be secret BEFORE reveal; publishing it now is fine.
  revealSummary: (ctx: RevealContext<GuessContent, GuessInput>) => {
    const indexes = correctOptions(ctx.answer as GuessAnswer | undefined)
    const correctIndex = indexes[0] ?? -1
    return {
      correctIndex,
      correctLabel: indexes.map((index) => ctx.content.options[index]?.label || `Вариант ${index + 1}`).join(', '),
      ...(indexes.length > 1 ? { correctChoices: indexes } : {}),
      // The reveal picture is withheld from the published config; carry it here so
      // phones can show it at the reveal (this payload is published only at reveal).
      revealImage: ctx.content.revealImage ?? '',
    }
  },
  aggregate: (ctx: BlockResultsContext<GuessContent, GuessInput>): ResultsFragment => {
    const tallies = ctx.players.map((p) => ({
      id: p.id,
      name: p.name,
      joinedAtIndex: p.joinedAtIndex,
      correct: 0,
      eligible: 0,
    }))
    for (const { index } of ctx.rounds) {
      const correct = correctOptions(ctx.answerFor(index) as GuessAnswer | undefined)
      const inputs = ctx.inputsFor(index)
      for (const t of tallies) {
        if (!isEligible(t.joinedAtIndex, index)) continue
        t.eligible++
        const input = inputs.get(t.id)
        // Only a correct answer scores. A wrong or missing answer earns nothing.
        if (matchesAnswer(input, correct)) t.correct++
      }
    }
    tallies.sort((a, b) => b.correct - a.correct || a.name.localeCompare(b.name))
    return {
      leaderboard: tallies.map((t) => ({
        id: t.id,
        name: t.name,
        score: t.correct,
        detail: `${t.correct} / ${t.eligible}`,
      })),
      stats: [
        { label: 'Раунды викторины', value: ctx.rounds.length },
      ],
    }
  },
})
