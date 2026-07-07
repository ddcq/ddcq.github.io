import { PropsWithChildren } from 'react'
import { Parallax, ParallaxBanner, ParallaxBannerLayer } from 'react-scroll-parallax'
import cx from '@/utils/classnames'

export function Image({ url }: { url: string }) {
  return (
    <ParallaxBanner
      layers={[
        {
          image: url,
          speed: -50,
          expanded: false,
          scale: [0.9, 1.6],
        },
      ]}
      className="min-h-[60vh] lg:min-h-screen"
    />
  )
}

export function Text({ children, title, className }: PropsWithChildren<{ title?: string; className?: string }>) {
  return (
    <section className={cx('relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-16 lg:py-24', className)}>
      {title && <h2 className="ds-section-title mb-8">{title}</h2>}
      <div className="text-body text-base-content/70 leading-relaxed space-y-4 max-w-4xl">
        {children}
      </div>
    </section>
  )
}

export function Banner({ children, image }: PropsWithChildren<{ image: string }>) {
  return (
    <ParallaxBanner className="min-h-[50vh] lg:h-screen">
      <ParallaxBannerLayer image={image} />
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-base-100/60 to-transparent">
        <h1 className="text-display text-base-content text-center px-4">{children}</h1>
      </div>
    </ParallaxBanner>
  )
}
