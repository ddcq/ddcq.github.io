"use client"

import { useTheme } from '@/hooks/useTheme'
import { PropsWithChildren } from 'react'
import { ParallaxProvider } from 'react-scroll-parallax'

function ThemeInit() {
  useTheme()
  return null
}

export default function Providers({ children }: PropsWithChildren<unknown>) {
  return (
    <ParallaxProvider>
      <ThemeInit />
      {children}
    </ParallaxProvider>
  )
}
