import {
  Children,
  cloneElement,
  isValidElement,
  type AnchorHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TableHTMLAttributes,
  type ThHTMLAttributes,
} from 'react'
import type { MDXComponents } from 'mdx/types'

import { MediaFigure } from '@/components/ui/media-figure'
import { extractHeadings, type FlatHeading } from '@/content/heading-tree'
import { loadArticleMdxComponent } from '@/content/mdx-pipeline'

type ArticleMdxProps = Readonly<{
  expectedHeadings?: readonly FlatHeading[]
  source: string
  sourcePath?: string
}>

type EditorialProps = Readonly<{
  children?: ReactNode
  title?: string
}>

function safeHref(value: string | undefined): string | null {
  if (!value) return null
  if (/^#[a-z0-9-]+$/.test(value)) return value
  if (/^\/(?!\/)(?:[a-z0-9#/?=&._~-]+)$/i.test(value)) return value
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

function positiveInteger(value: string, name: string): number {
  if (!/^[1-9]\d*$/.test(value)) throw new Error(`Figure ${name} must be a positive integer.`)
  return Number(value)
}

function DataTable({ caption, children }: Readonly<{ caption: string; children?: ReactNode }>) {
  const content = Children.toArray(children)
  if (content.length !== 1 || !isValidElement(content[0])) {
    throw new Error('DataTable must contain exactly one Markdown table.')
  }
  return cloneElement(content[0] as ReactElement<{ caption?: string }>, { caption })
}

function Figure({
  alt,
  caption,
  height,
  sizes,
  src,
  width,
}: Readonly<Record<'alt' | 'height' | 'src' | 'width', string> & {
  caption?: string
  sizes?: string
}>) {
  return (
    <MediaFigure
      alt={alt}
      caption={caption}
      height={positiveInteger(height, 'height')}
      sizes={sizes ?? '(min-width: 64rem) 46rem, 100vw'}
      src={src}
      width={positiveInteger(width, 'width')}
    />
  )
}

function RelatedLink({ children, href }: Readonly<{ children?: ReactNode; href: string }>) {
  const safe = safeHref(href)
  if (!safe) return <span>{children}</span>
  const external = safe.startsWith('http')
  return <a href={safe} rel={external ? 'noreferrer' : undefined}>{children}</a>
}

function createComponents(headings: readonly FlatHeading[]): MDXComponents {
  let currentSection = 'Article reference'
  let headingIndex = 0

  const heading = (depth: 2 | 3, children: ReactNode) => {
    const expected = headings[headingIndex]
    if (!expected || expected.depth !== depth) {
      throw new Error('Rendered article heading order does not match the validated content index.')
    }
    headingIndex += 1
    if (depth === 2) currentSection = expected.text
    return depth === 2
      ? <h2 id={expected.id}>{children}</h2>
      : <h3 id={expected.id}>{children}</h3>
  }

  return {
    wrapper: ({ children }: Readonly<{ children?: ReactNode }>) => (
      <div className="article-body" data-testid="article-body">{children}</div>
    ),
    h2: ({ children }) => heading(2, children),
    h3: ({ children }) => heading(3, children),
    a: ({ children, href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => {
      const safe = safeHref(href)
      if (!safe) return <span>{children}</span>
      const external = safe.startsWith('http')
      return <a {...props} href={safe} rel={external ? 'noreferrer' : undefined}>{children}</a>
    },
    table: ({ caption, children, ...props }: TableHTMLAttributes<HTMLTableElement> & { caption?: string }) => {
      const label = caption || currentSection
      return (
        <div aria-label={`${label} table`} className="article-table-scroll" role="region" tabIndex={0}>
          <table {...props}>
            <caption>{label}</caption>
            {children}
          </table>
        </div>
      )
    },
    th: (props: ThHTMLAttributes<HTMLTableCellElement>) => <th {...props} scope="col" />,
    Callout: ({ children, title, type }: EditorialProps & Readonly<{ type?: string }>) => (
      <aside aria-label={title} className="article-callout" data-tone={type}>
        <strong>{title}</strong>
        {children}
      </aside>
    ),
    DataTable,
    Figure,
    Steps: ({ children, title }: EditorialProps) => (
      <section aria-label={title} className="article-steps">
        {title ? <p className="article-steps__title">{title}</p> : null}
        {children}
      </section>
    ),
    FAQGroup: ({ children }: EditorialProps) => <section className="article-faq">{children}</section>,
    RelatedLink,
  }
}

export function ArticleMdx({ expectedHeadings, source, sourcePath = 'article.mdx' }: ArticleMdxProps) {
  const headings = extractHeadings(source)
  if (expectedHeadings && JSON.stringify(headings) !== JSON.stringify(expectedHeadings)) {
    throw new Error('Rendered article heading IDs do not match the validated content index.')
  }
  const Content = loadArticleMdxComponent(source, sourcePath)
  return Content({ components: createComponents(headings) })
}
