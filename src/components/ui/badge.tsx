import type { ReactNode } from 'react'

export type BadgeTone =
  | 'default'
  | 'accent'
  | 'success'
  | 'warning'
  | 'tier-s'
  | 'tier-a'
  | 'tier-b'
  | 'tier-c'
  | 'tier-d'

type BadgeProps = {
  children: ReactNode
  tone?: BadgeTone
}

export function Badge({ children, tone = 'default' }: BadgeProps) {
  return <span className="ui-badge" data-tone={tone}>{children}</span>
}

export default Badge
