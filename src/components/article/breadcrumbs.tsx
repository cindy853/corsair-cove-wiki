import Link from 'next/link'

type BreadcrumbsProps = Readonly<{
  currentItem: string
}>

export function Breadcrumbs({ currentItem }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="article-breadcrumbs">
      <ol>
        <li><Link href="/">Home</Link></li>
        <li><Link href="/wiki/#guides">Guides</Link></li>
        <li><span aria-current="page">{currentItem}</span></li>
      </ol>
    </nav>
  )
}
