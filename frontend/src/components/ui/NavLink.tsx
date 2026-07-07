'use client'

import NextLink from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'

type NavLinkProps = Omit<ComponentProps<typeof NextLink>, 'className'> & {
  className?: string | ((props: { isActive: boolean }) => string)
}

export function NavLink({ href, className, ...props }: NavLinkProps) {
  const pathname = usePathname()
  const path = typeof href === 'string' ? href : (href.pathname ?? '/')
  const isActive = pathname === path || (path !== '/' && pathname.startsWith(path))

  const resolvedClass =
    typeof className === 'function' ? className({ isActive }) : className

  return <NextLink href={href} className={resolvedClass} {...props} />
}
