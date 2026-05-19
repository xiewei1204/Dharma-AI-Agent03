import { computed, ref, watch } from 'vue'

export type ThemeKey = 'morning' | 'evening' | 'auto'

const themeStorageKey = 'zendream_theme_mode'
const savedTheme = window.localStorage.getItem(themeStorageKey)
const activeTheme = ref<ThemeKey>(savedTheme === 'evening' || savedTheme === 'auto' ? savedTheme : 'morning')

const resolvedTheme = computed<'morning' | 'evening'>(() => {
  if (activeTheme.value === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'evening' : 'morning'
  }
  return activeTheme.value
})

const themeRootClass = computed(() => `theme-${resolvedTheme.value}`)

watch(
  activeTheme,
  (theme) => {
    window.localStorage.setItem(themeStorageKey, theme)
    document.documentElement.dataset.theme = resolvedTheme.value
    document.body.dataset.theme = resolvedTheme.value
  },
  { immediate: true }
)

watch(
  resolvedTheme,
  (theme) => {
    document.documentElement.dataset.theme = theme
    document.body.dataset.theme = theme
  },
  { immediate: true }
)

export function useTheme() {
  function setTheme(theme: ThemeKey) {
    activeTheme.value = theme
  }

  return {
    activeTheme,
    resolvedTheme,
    themeRootClass,
    setTheme
  }
}