import type { HTMLAttributes, ReactNode } from 'react'

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Optional semantic 8-bit pixel emphasis border (attention = gold/crimson, aurora = mana blue). */
  starBorder?: boolean
  starTone?: 'aurora' | 'attention'
}

/**
 * Crisp 8-bit pixel surface container (8bitcn-ui).
 * Preserves SpotlightCard export/props for backward compatibility without neon glows or radial mouse effects.
 */
export function SpotlightCard({
  children,
  className = '',
  starBorder = false,
  starTone = 'aurora',
  ...rest
}: SpotlightCardProps) {
  const classes = [
    'tw-px-box',
    starBorder ? (starTone === 'attention' ? 'tw-px-emphasis-gold' : 'tw-px-emphasis-blue') : '',
    className
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div {...rest} className={classes}>
      {children}
    </div>
  )
}
