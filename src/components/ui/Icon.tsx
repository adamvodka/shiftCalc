import type { SVGProps } from 'react'
import type { LucideIcon } from 'lucide-react'

interface Props extends SVGProps<SVGSVGElement> {
  icon: LucideIcon
  size?: number
}

export function Icon({ icon: IconComponent, size = 18, ...props }: Props) {
  return (
    <IconComponent
      aria-hidden="true"
      focusable="false"
      size={size}
      strokeWidth={1.8}
      {...props}
    />
  )
}
