import { GoogleAnalytics } from '@next/third-parties/google'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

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
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter articles={publishedArticles} />
      </body>
      <ProductionGoogleAnalytics environment={process.env.NODE_ENV} />
    </html>
  )
}
