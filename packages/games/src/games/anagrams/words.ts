import { seededShuffle } from '../../runtime/derive'

export const ANAGRAM_SECONDS = 35
export const ANAGRAM_MAX_WORDS = 50

export function isAnagramWord(value: string): boolean {
  const word = value.trim().normalize('NFC')
  const letters = Array.from(word)
  return letters.length >= 2 && letters.length <= 30 && /^\p{L}+$/u.test(word) && new Set(letters.map((letter) => letter.toLowerCase())).size > 1
}

export function scrambleWord(value: string, seed: string): string {
  const letters = Array.from(value.trim().normalize('NFC'))
  const shuffled = seededShuffle(seed)(letters)
  if (shuffled.join('').toLowerCase() === letters.join('').toLowerCase()) {
    const other = shuffled.findIndex((letter) => letter.toLowerCase() !== shuffled[0]?.toLowerCase())
    if (other > 0) [shuffled[0], shuffled[other]] = [shuffled[other]!, shuffled[0]!]
  }
  return shuffled.join(' ')
}
