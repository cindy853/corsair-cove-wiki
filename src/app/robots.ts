import type { MetadataRoute } from 'next'

import { getSiteOrigin } from '@/seo/metadata'

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin()
  return {
    rules: {
      allow: '/',
      userAgent: '*',
    },
    sitemap: new URL('/sitemap.xml', origin).toString(),
  }
}
