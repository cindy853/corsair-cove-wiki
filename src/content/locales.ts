export type RegisteredLocale = 'en' | 'zh' | 'ja' | 'de' | 'fr'

export type EnabledLocale = 'en'

export type LocaleDefinition = Readonly<{
  code: RegisteredLocale
  label: string
  nativeLabel: string
  enabled: boolean
}>

export const localeRegistry = [
  { code: 'en', label: 'English', nativeLabel: 'English', enabled: true },
  { code: 'zh', label: 'Chinese', nativeLabel: '中文', enabled: false },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', enabled: false },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', enabled: false },
  { code: 'fr', label: 'French', nativeLabel: 'Français', enabled: false },
] as const satisfies readonly LocaleDefinition[]

export function isEnabledLocale(locale: unknown): locale is EnabledLocale {
  return localeRegistry.some((candidate) => candidate.code === locale && candidate.enabled)
}
