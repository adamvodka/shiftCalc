import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'icon' | 'day' | 'quiet'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant = 'secondary', className = '', ...props }: Props) {
  return (
    <button
      {...props}
      className={`ui-button ui-button--${variant}${className ? ` ${className}` : ''}`}
    />
  )
}
