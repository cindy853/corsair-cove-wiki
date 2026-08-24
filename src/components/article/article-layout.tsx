import type { ReactNode } from 'react'

type ArticleLayoutProps = Readonly<{
  children: ReactNode
  rail: ReactNode
}>

export function ArticleLayout({ children, rail }: ArticleLayoutProps) {
  return (
    <div className="article-layout">
      <div className="article-layout__main">{children}</div>
      <aside className="article-layout__rail">
        <div className="article-layout__rail-sticky">{rail}</div>
      </aside>
    </div>
  )
}
