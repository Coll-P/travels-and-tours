import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { SetupBanner } from './SetupBanner'

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SetupBanner />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
