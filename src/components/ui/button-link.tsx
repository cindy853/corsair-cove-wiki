import Link from 'next/link'
import type { AnchorHTMLAttributes, ReactNode } from 'react'

type ButtonLinkProps = {
  children: ReactNode
  external?: boolean
  href: string
  variant?: 'primary' | 'secondary'
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>

export function ButtonLink({
  children,
  className,
  external = false,
  href,
  variant = 'primary',
  ...anchorProps
}: ButtonLinkProps) {
  const classes = ['ui-button-link', `ui-button-link--${variant}`, className]
    .filter(Boolean)
    .join(' ')

  if (external) {
    return (
      <a {...anchorProps} className={classes} href={href} rel="noopener noreferrer" target="_blank">
        {children}
      </a>
    )
  }

  return (
    <Link {...anchorProps} className={classes} href={href}>
      {children}
    </Link>
  )
}

export default ButtonLink
