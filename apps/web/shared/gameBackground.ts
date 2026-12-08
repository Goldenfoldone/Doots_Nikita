export const gameBackgrounds = [
  { label: 'Зимний лес', url: '/backgrounds/winter-forest.jpg' },
  { label: 'Праздничные огни', url: '/backgrounds/festive-lights.jpg' },
  { label: 'Золотые шары', url: '/backgrounds/golden-ornaments.jpg' },
]

export function isGameBackgroundUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2000) return false
  if (gameBackgrounds.some(({ url }) => url === value)) return true
  return URL.canParse(value) && /^https?:\/\//i.test(value)
}