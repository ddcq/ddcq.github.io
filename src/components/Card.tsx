import cx from '../utils/classnames'
import { ElementType, ReactNode, ComponentPropsWithoutRef } from 'react'

type CardProps<T extends ElementType> = {
  children: ReactNode
  className?: string
  as?: T
  innerRef?: React.Ref<HTMLElement>
} & ComponentPropsWithoutRef<T>

export default function Card<T extends ElementType = 'div'>({
  children,
  className,
  as,
  innerRef,
  ...props
}: CardProps<T>) {
  const Tag = as || 'div'
  return (
    <Tag ref={innerRef as any} className={cx('ds-card', className)} {...props}>
      {children}
    </Tag>
  )
}
