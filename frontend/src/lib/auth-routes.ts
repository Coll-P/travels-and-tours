/** Paths that require an authenticated session */
export const PROTECTED_PATH_PREFIXES = ['/account'] as const

export const ADMIN_PROTECTED_PREFIX = '/admin'
export const ADMIN_LOGIN_PATH = '/admin/login'
export const ADMIN_PUBLIC_PATHS = [ADMIN_LOGIN_PATH] as const

/** Tourist auth pages — logged-in users are sent to their dashboard */
export const AUTH_PATH_PREFIXES = ['/login', '/sign-in', '/sign-up', '/forgot-password'] as const

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_PROTECTED_PREFIX || pathname.startsWith(`${ADMIN_PROTECTED_PREFIX}/`)
}

export function isAdminLoginPath(pathname: string): boolean {
  return pathname === ADMIN_LOGIN_PATH
}

export function isAdminProtectedPath(pathname: string): boolean {
  return isAdminPath(pathname) && !ADMIN_PUBLIC_PATHS.includes(pathname as (typeof ADMIN_PUBLIC_PATHS)[number])
}

export function isAuthPath(pathname: string): boolean {
  return AUTH_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function loginPathWithRedirect(returnTo: string): string {
  const params = new URLSearchParams({ redirect: returnTo })
  return `/login?${params.toString()}`
}

export function adminLoginPathWithRedirect(returnTo: string): string {
  const params = new URLSearchParams({ redirect: returnTo })
  return `${ADMIN_LOGIN_PATH}?${params.toString()}`
}
