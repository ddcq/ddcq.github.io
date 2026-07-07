'use client'

import { useTheme } from '@/hooks/useTheme'
import cx from '@/utils/classnames'
import daisyThemes from 'daisyui/src/theming/themes'
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'

export default function ThemeSelector() {
  const router = useRouter()
  const [, saveTheme] = useTheme()

  const themes = useMemo(() => {
    return Object.entries(
      Object.groupBy(
        Object.entries(daisyThemes as Record<string, Record<string, string>>),
        ([, theme]) => theme['color-scheme']
      )
    ) as [string, [string, Record<string, string>][]][]
  }, [])

  return (
    <div className="flex flex-col w-screen min-h-screen gap-8 p-8">
      {themes.map(([mode, themesByMode]) => (
        <div key={mode}>
          <h1 className="text-heading-2 font-bold underline mb-4 capitalize">Themes {mode}</h1>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {themesByMode.map(([id]) => (
              <div
                key={id}
                data-theme={id}
                className="bg-base-100 text-base-content w-full cursor-pointer shadow-md rounded-xl overflow-hidden"
                onClick={() => {
                  saveTheme(id)
                  router.back()
                }}
              >
                <div className="grid grid-cols-5 grid-rows-3">
                  <div className="bg-base-200 col-start-1 row-start-1" />
                  <div className="bg-base-300 col-start-1 row-start-2" />
                  <div className="bg-base-content col-start-1 row-start-3" />
                  <div className="bg-base-100 col-span-4 col-start-2 row-span-3 row-start-1 flex flex-col gap-1 p-2">
                    <div className="font-bold text-sm capitalize">{id}</div>
                    <div className="flex flex-wrap gap-1">
                      <Char bg="bg-primary" text="text-primary-content" />
                      <Char bg="bg-secondary" text="text-secondary-content" />
                      <Char bg="bg-accent" text="text-accent-content" />
                      <Char bg="bg-neutral" text="text-neutral-content" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Char({ bg, text }: { bg: string; text: string }) {
  return (
    <div className={cx(bg, text, 'btn w-6 h-6 min-h-0 p-0 text-xs font-bold')}>
      A
    </div>
  )
}
