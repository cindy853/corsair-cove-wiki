export const CATEGORY_KEYS = [
  'guides',
  'golden-city',
  'population',
  'resources',
  'buildings',
  'trading',
  'exploration',
  'updates',
] as const

export type CategoryKey = (typeof CATEGORY_KEYS)[number]

export type Category = Readonly<{
  key: CategoryKey
  name: string
}>

export const categories: readonly Category[] = [
  { key: 'guides', name: 'Guides' },
  { key: 'golden-city', name: 'Golden City' },
  { key: 'population', name: 'Population' },
  { key: 'resources', name: 'Resources' },
  { key: 'buildings', name: 'Buildings' },
  { key: 'trading', name: 'Trading' },
  { key: 'exploration', name: 'Exploration' },
  { key: 'updates', name: 'Updates' },
]

export function isCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && (CATEGORY_KEYS as readonly string[]).includes(value)
}

export function primaryCategoryNames(): string[] {
  return categories.map((category) => category.name)
}
