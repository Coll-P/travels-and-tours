import type { Metadata, Viewport } from 'next'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'
import { Providers } from '@/components/providers'
import { MainLayout } from '@/components/layout/MainLayout'
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister'
import { pageMetadata, SITE_NAME } from '@/lib/seo'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
})

export const metadata: Metadata = {
  ...pageMetadata({
    title: SITE_NAME,
    description:
      "Tanzania's all-in-one travel platform — safaris, stays in Dar es Salaam & Mafia, Kilimanjaro packages, tours, and flights.",
    path: '/',
  }),
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: 'default',
  },
}

export const viewport: Viewport = {
  themeColor: '#09134e',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable}`} data-scroll-behavior="smooth">
      <body>
        <Providers>
          <ServiceWorkerRegister />
          <MainLayout>{children}
          </MainLayout>
        </Providers>
      </body>
    </html>
  )
}
