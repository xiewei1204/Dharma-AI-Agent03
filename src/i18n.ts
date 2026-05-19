import { createI18n } from 'vue-i18n'
import zhCN from './locales/zh-CN.json'
import enUS from './locales/en-US.json'
import thTH from './locales/th-TH.json'
import { defaultLocale, isSupportedLocale, localeStorageKey } from './i18n/locales'

const savedLocale = typeof window !== 'undefined' ? window.localStorage.getItem(localeStorageKey) : null
const initialLocale = savedLocale && isSupportedLocale(savedLocale) ? savedLocale : defaultLocale

export default createI18n({
  legacy: false,
  locale: initialLocale,
  fallbackLocale: defaultLocale,
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS,
    'th-TH': thTH
  }
})