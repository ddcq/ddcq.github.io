'use client'

import daisyThemes from 'daisyui/theme/object'
import { useEffect } from 'react'
import { useLocalStorage } from 'usehooks-ts'

export function useTheme() {
  const [savedTheme, saveTheme] = useLocalStorage('theme', 'dark')

  useEffect(() => {
    const el = document.documentElement
    const theme = daisyThemes[savedTheme] ?? daisyThemes.dark
    el.setAttribute('data-theme', savedTheme)
    el.setAttribute('color-scheme', theme['color-scheme'])
  }, [savedTheme])

  return [savedTheme, saveTheme] as const
}
