import Image from 'next/image'
import Link from 'next/link'

import { categories } from '@/content/categories'

import { LocaleSwitcher } from './locale-switcher'
import { MobileNavigation } from './mobile-navigation'

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-header__brand" href="/">
          <Image
            alt=""
            aria-hidden="true"
            height={40}
            src="/images/logo/corsair-cove-wiki-mark.png"
            width={40}
          />
          <span>Corsair Cove Wiki</span>
        </Link>
        <nav aria-label="Primary wiki categories" className="site-header__navigation">
          {categories.map((category) => (
            <Link href={`/${category.key}/`} key={category.key}>
              {category.name}
            </Link>
          ))}
        </nav>
        <div className="site-header__controls">
          <LocaleSwitcher />
          <MobileNavigation />
        </div>
      </div>
    </header>
  )
}

export default SiteHeader
