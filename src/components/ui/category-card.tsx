import Link from 'next/link'

import type { Category, CategoryKey } from '@/content/categories'

import { MediaFigure } from './media-figure'

type CategoryCardProps = Readonly<{
  category: Category
  description: string
  href?: `/#${CategoryKey}` | `/wiki/#${CategoryKey}` | `/wiki/${CategoryKey}/`
  image?: Readonly<{
    alt: string
    src: string
  }>
}>

function CategoryCardContent({ category, description, image }: Omit<CategoryCardProps, 'href'>) {
  return (
    <article className="category-card">
      {image ? (
        <MediaFigure
          alt={image.alt}
          height={1080}
          sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 50vw, 100vw"
          src={image.src}
          width={1920}
        />
      ) : null}
      <div className="category-card__body">
        <h3>{category.name}</h3>
        <p>{description}</p>
        <span className="category-card__status">Explore {category.name}</span>
      </div>
    </article>
  )
}

export function CategoryCard({ category, description, href, image }: CategoryCardProps) {
  if (!href) {
    return (
      <article className="category-card category-card--unavailable">
        {image ? (
          <MediaFigure
            alt={image.alt}
            height={1080}
            sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 50vw, 100vw"
            src={image.src}
            width={1920}
          />
        ) : null}
        <div className="category-card__body">
          <h3>{category.name}</h3>
          <p>{description}</p>
          <span className="category-card__status">Coming soon</span>
        </div>
      </article>
    )
  }

  return (
    <Link className="category-card__link" href={href}>
      <CategoryCardContent category={category} description={description} image={image} />
    </Link>
  )
}

export default CategoryCard
