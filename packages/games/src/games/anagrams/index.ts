import { defineBlock, defineGame, z } from '@doot-games/sdk'
import { answerBlock, answerContentSchema, type AnswerInput } from '../../blocks/answer/block'
import { ANAGRAM_SECONDS, isAnagramWord } from './words'

const schema = answerContentSchema.extend({
  word: z.string().describe('Слово').refine(isAnagramWord, 'Введите одно слово из 2–30 букв, среди которых есть разные.'),
  answers: z.array(z.string()).default([]),
})

type AnagramContent = z.infer<typeof schema>

function content(word: string): AnagramContent {
  return {
    word, subject: 'Соберите слово из букв', prompt: '',
    image: '', audio: '', answers: [], fuzzy: false, exact: true, timer: ANAGRAM_SECONDS,
  }
}

const anagramBlock = defineBlock<AnagramContent, AnswerInput>({
  emptyInput: answerBlock.emptyInput,
  isComplete: answerBlock.isComplete,
  PlayerInput: answerBlock.PlayerInput,
  HostDisplay: answerBlock.HostDisplay,
  PlayerReveal: answerBlock.PlayerReveal,
  revealSummary: answerBlock.revealSummary,
  aggregate: answerBlock.aggregate,
  scoring: answerBlock.scoring,
  kind: 'anagram',
  name: 'Анаграмма',
  contentSchema: schema,
  defaultContent: () => content('снежинка'),
  defaultTimer: ANAGRAM_SECONDS,
  timerOf: () => ANAGRAM_SECONDS,
  answerOf: (c) => ({ answers: c.word ? [c.word.trim().normalize('NFC')] : [] }),
  redactContent: (c) => ({ ...c, word: '', answers: [] }),
})

const defaultConfig = {
  title: 'Анаграммы',
  rounds: ['снежинка', 'мандарин', 'гирлянда', 'подарок', 'каникулы'].map((word) => ({
    block: 'anagram',
    content: content(word),
  })),
}

export const anagrams = defineGame({
  manifest: {
    id: 'anagrams',
    name: 'Анаграммы',
    description: 'Соберите слово из перемешанных букв за 35 секунд.',
    version: '0.1.0',
    author: 'Doot',
    capabilities: ['timer'],
    minPlayers: 1,
    flagship: true,
  },
  blocks: [anagramBlock],
  defaultConfig,
  buildConfig: () => defaultConfig,
})
