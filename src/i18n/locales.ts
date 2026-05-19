export const supportedLocales = [
  { key: 'zh-CN', label: '简体中文', nativeLabel: '简体中文', icon: 'twemoji:flag-china' },
  { key: 'en-US', label: 'English', nativeLabel: 'English', icon: 'twemoji:flag-united-states' },
  { key: 'th-TH', label: 'Thai', nativeLabel: 'ไทย', icon: 'twemoji:flag-thailand' }
] as const

export type SupportedLocale = typeof supportedLocales[number]['key']
export const defaultLocale: SupportedLocale = 'zh-CN'
export const localeStorageKey = 'zendream.locale'

export function isSupportedLocale(locale: string): locale is SupportedLocale {
  return supportedLocales.some((item) => item.key === locale)
}
