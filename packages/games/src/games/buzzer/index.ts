/** Buzzer, a single-type trivia game composing only the buzzer block: a question
 *  appears, the first correct buzz-in scores the most, and the stakes rise each
 *  round. Like Guess/Poll, it is a primitive single-block game (not a flagship),
 *  so it shows up in the "Build from blocks" row on Create. */
import { type RoundInstance, defineGame } from '@doot-games/sdk'
import { buzzerBlock } from '../../blocks/buzzer/block'

// Three rounds with rising stakes; the author swaps in their own questions.
const rounds: RoundInstance[] = [
  {
    block: 'buzzer',
    content: {
      subject: "Разминка",
      prompt: "Какая планета ближе всего к Солнцу?",
      image: '',
      timer: 20,
      options: [{ label: "Меркурий" }, { label: "Венера" }, { label: "Марс" }, { label: "Земля" }],
      correct: 0,
      points: 100,
    },
  },
  {
    block: 'buzzer',
    content: {
      subject: "Посложнее",
      prompt: "Сколько костей в теле взрослого человека?",
      image: '',
      timer: 20,
      options: [{ label: '206' }, { label: '198' }, { label: '224' }, { label: '180' }],
      correct: 0,
      points: 200,
    },
  },
  {
    block: 'buzzer',
    content: {
      subject: "Вопрос на победу",
      prompt: "Какому элементу соответствует символ Au?",
      image: '',
      timer: 20,
      options: [{ label: "Золото" }, { label: "Серебро" }, { label: "Алюминий" }, { label: "Аргон" }],
      correct: 0,
      points: 300,
    },
  },
]

export const buzzer = defineGame({
  manifest: {
    id: 'buzzer',
    name: 'Кто быстрее?',
    version: '0.1.0',
    description: 'Нажмите кнопку и дайте правильный ответ быстрее остальных.',
    author: 'Doot',
    capabilities: ['timer', 'images'],
    minPlayers: 1,
  },
  blocks: [buzzerBlock],
  defaultConfig: { title: "Кто быстрее?", rounds },
})
