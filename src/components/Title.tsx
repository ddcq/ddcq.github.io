import type { PropsWithChildren } from 'react'
export default function Title({ children }: PropsWithChildren<unknown>) {
  return (
    <div className="w-full text-center my-12">
      <h2 className="ds-section-title">{children}</h2>
    </div>
  )
}
