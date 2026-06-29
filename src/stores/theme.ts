import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

export type ThemeMode = 'light' | 'dark'

function syncDocumentTheme(mode: ThemeMode) {
  if (typeof document === 'undefined') {
    return
  }

  document.documentElement.classList.toggle('dark', mode === 'dark')
  document.documentElement.dataset.theme = mode
}

export const useThemeStore = defineStore(
  'theme',
  () => {
    const mode = ref<ThemeMode>('light')
    const isDark = computed(() => mode.value === 'dark')

    function setTheme(value: ThemeMode) {
      mode.value = value
    }

    function toggleTheme() {
      mode.value = mode.value === 'dark' ? 'light' : 'dark'
    }

    function applyTheme() {
      syncDocumentTheme(mode.value)
    }

    watch(mode, syncDocumentTheme, { immediate: true })

    return {
      mode,
      isDark,
      setTheme,
      toggleTheme,
      applyTheme,
    }
  },
  {
    persist: true,
  },
)

export default useThemeStore
