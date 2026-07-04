import cx from '../utils/classnames'
import { ElementType, ReactNode, ComponentPropsWithoutRef } from 'react'

type CardProps<T extends ElementType> = {
  children: ReactNode
  className?: string
  as?: T
} & ComponentPropsWithoutRef<T>

export default function Card<T extends ElementType = 'div'>({
  children,
  className,
  as,
  ...props
}: CardProps<T>) {
  const Tag = as || 'div'
  return (
    <Tag className={cx('ds-card', className)} {...props}>
      {children}
    </Tag>
  )
}
