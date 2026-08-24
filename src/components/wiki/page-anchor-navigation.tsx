const pageAnchors = [
  { href: '#introduction', label: 'Introduction' },
  { href: '#category-reference', label: 'Category Reference' },
  { href: '#categories', label: 'Categories' },
  { href: '#featured-articles', label: 'Featured Articles' },
  { href: '#all-articles', label: 'All Articles' },
  { href: '#explore-more', label: 'Explore More' },
] as const

export function PageAnchorNavigation() {
  return (
    <section
      className="wiki-module wiki-page-anchors"
      data-module="page-anchors"
      data-testid="wiki-module"
    >
      <nav aria-label="On This Page" className="wiki-module__inner">
        <p className="wiki-page-anchors__label">On This Page</p>
        <ul>
          {pageAnchors.map((anchor) => (
            <li key={anchor.href}><a href={anchor.href}>{anchor.label}</a></li>
          ))}
        </ul>
      </nav>
    </section>
  )
}

export default PageAnchorNavigation
