'use client'

import { useEffect, useMemo, useState } from 'react'

export type TocHeading = Readonly<{
  children: readonly TocHeading[]
  id: string
  text: string
}>

type TableOfContentsProps = Readonly<{
  headings: readonly TocHeading[]
  variant: 'desktop' | 'mobile'
}>

function flattenHeadingIds(headings: readonly TocHeading[]): string[] {
  return headings.flatMap((heading) => [heading.id, ...flattenHeadingIds(heading.children)])
}

function TocList({
  activeId,
  headings,
}: Readonly<{ activeId: string | null; headings: readonly TocHeading[] }>) {
  return (
    <ol>
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            aria-current={activeId === heading.id ? 'location' : undefined}
            href={`#${heading.id}`}
          >
            {heading.text}
          </a>
          {heading.children.length > 0 ? (
            <TocList activeId={activeId} headings={heading.children} />
          ) : null}
        </li>
      ))}
    </ol>
  )
}

export function TableOfContents({ headings, variant }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const headingIds = useMemo(() => flattenHeadingIds(headings), [headings])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return

    const visibleIds = new Set<string>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleIds.add(entry.target.id)
        else visibleIds.delete(entry.target.id)
      }
      const firstVisible = headingIds.find((id) => visibleIds.has(id))
      if (firstVisible) setActiveId(firstVisible)
    }, {
      rootMargin: '0px 0px -65% 0px',
      threshold: [0, 1],
    })

    for (const id of headingIds) {
      const heading = document.getElementById(id)
      if (heading) observer.observe(heading)
    }
    return () => observer.disconnect()
  }, [headingIds])

  if (variant === 'mobile') {
    return (
      <details className="article-toc article-toc--mobile" data-testid="mobile-table-of-contents" open>
        <summary>On This Page</summary>
        <nav aria-label="On This Page mobile">
          <TocList activeId={activeId} headings={headings} />
        </nav>
      </details>
    )
  }

  return (
    <nav aria-label="On This Page" className="article-toc article-toc--desktop">
      <p>On This Page</p>
      <TocList activeId={activeId} headings={headings} />
    </nav>
  )
}
