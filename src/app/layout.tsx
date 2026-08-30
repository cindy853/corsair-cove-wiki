import { GoogleAnalytics } from '@next/third-parties/google'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { SiteAdSlot } from '@/components/ads/site-ad-slot'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { readShellArticleSummaries } from '@/content/shell-content'
import { getSiteOrigin } from '@/seo/metadata'

import './globals.css'

type RootLayoutProps = Readonly<{
  children: ReactNode
}>

type ProductionGoogleAnalyticsProps = Readonly<{
  environment: string | undefined
}>

export function ProductionGoogleAnalytics({ environment }: ProductionGoogleAnalyticsProps) {
  return environment === 'production' ? <GoogleAnalytics gaId="G-OVNL635ENB" /> : null
}

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  metadataBase: getSiteOrigin(),
  title: 'Corsair Cove Wiki',
}

export default function RootLayout({ children }: RootLayoutProps) {
  const publishedArticles = readShellArticleSummaries()

  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <SiteHeader />
        <SiteAdSlot environment={process.env.NODE_ENV} placement="top" />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteAdSlot environment={process.env.NODE_ENV} placement="bottom" />
        <SiteFooter articles={publishedArticles} />
      </body>
      <ProductionGoogleAnalytics environment={process.env.NODE_ENV} />
    </html>
  )
}
