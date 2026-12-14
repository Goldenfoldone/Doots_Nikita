import { expect, it } from 'vitest'
import { matchAnswer } from '../../blocks/text-match'
import { resolveComposition } from '../../runtime/decks'
import { gameAnswerKeys, gameRounds, redactGameConfig } from '../../runtime/derive'
import { anagrams } from './index'
import { isAnagramWord, scrambleWord } from './words'

it('preserves repeated letters and never displays the original order', () => {
  const word = 'снежинка'
  const shuffled = scrambleWord(word, 'ROOM')
  expect(shuffled.replaceAll(' ', '')).not.toBe(word)
  expect(shuffled.split(' ').sort()).toEqual([...word].sort())
  expect(scrambleWord(word, 'ROOM')).toBe(shuffled)
  expect(scrambleWord('ёж', 'ROOM')).toBe('ж ё')
  expect(isAnagramWord('Аа')).toBe(false)
})

it('compiles words into 35-second rounds and keeps the key private', () => {
  const config = resolveComposition(anagrams, anagrams.defaultConfig, 'ROOM')
  const visible = redactGameConfig(anagrams, config)
  expect(gameRounds(anagrams, config)[0]?.timer).toBe(35)
  expect(gameAnswerKeys(anagrams, config)[0]).toEqual({ answers: ['снежинка'] })
  expect(visible.rounds[0]?.content).toMatchObject({
    word: '', answers: [], exact: true, prompt: scrambleWord('снежинка', 'ROOM:0'),
  })
})

it('ignores case and outer spaces while requiring the original letters', () => {
  expect(matchAnswer('  ЁЛКА ', ['ёлка'], { exact: true })).toBe(true)
  expect(matchAnswer('елка', ['ёлка'], { exact: true })).toBe(false)
})
