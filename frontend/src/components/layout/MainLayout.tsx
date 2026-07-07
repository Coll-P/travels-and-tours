'use client'

import { usePathname } from 'next/navigation'
import { Header } from './Header'
import { Footer } from './Footer'
import { SetupBanner } from './SetupBanner'

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdminArea = pathname?.startsWith('/admin')

  if (isAdminArea) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SetupBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
