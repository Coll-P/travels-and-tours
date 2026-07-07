import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import {
  isAuthPath,
  isAdminProtectedPath,
  isProtectedPath,
} from '@/lib/auth-routes'
import { accountDashboardPath } from '@/lib/constants'

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const { pathname } = request.nextUrl

  if (isAdminProtectedPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/admin/login'
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isProtectedPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isAuthPath(pathname) && user && pathname !== '/reset-password') {
    const accountType =
      (user.user_metadata?.account_type as 'traveler' | 'host' | undefined) ?? 'traveler'
    const dashboard = accountDashboardPath(accountType)
    const redirect = request.nextUrl.searchParams.get('redirect')
    const destination = redirect && redirect.startsWith('/') ? redirect : dashboard
    const url = request.nextUrl.clone()
    url.pathname = destination
    url.search = ''
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
