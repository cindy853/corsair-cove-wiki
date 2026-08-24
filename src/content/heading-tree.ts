export type FlatHeading = Readonly<{
  depth: 2 | 3
  id: string
  text: string
}>

export type HeadingNode = Readonly<{
  id: string
  text: string
  children: HeadingNode[]
}>

function headingText(markdown: string): string {
  return markdown
    .replace(/\s+\{#[-\w]+\}\s*$/, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

export function slugifyHeading(text: string): string {
  const slug = text
    .normalize('NFKD')
    .toLocaleLowerCase('en')
    .replace(/[’']/g, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '')

  return slug || 'section'
}

export function createHeadingIdGenerator(): (text: string) => string {
  const nextSuffix = new Map<string, number>()
  const usedIds = new Set<string>()

  return (text: string) => {
    const base = slugifyHeading(text)
    let candidate = base
    let suffix = nextSuffix.get(base) ?? 2

    while (usedIds.has(candidate)) {
      candidate = `${base}-${suffix}`
      suffix += 1
    }

    usedIds.add(candidate)
    nextSuffix.set(base, suffix)
    return candidate
  }
}

export function extractHeadings(source: string): FlatHeading[] {
  const headings: FlatHeading[] = []
  const makeId = createHeadingIdGenerator()
  let fence: { marker: '`' | '~'; length: number } | null = null

  for (const line of source.replace(/\r\n?/g, '\n').split('\n')) {
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line)
    if (fenceMatch) {
      const marker = fenceMatch[1][0] as '`' | '~'
      if (!fence) {
        fence = { marker, length: fenceMatch[1].length }
      } else if (fence.marker === marker && fenceMatch[1].length >= fence.length) {
        fence = null
      }
      continue
    }
    if (fence) continue

    const match = /^\s{0,3}(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line)
    if (!match) continue

    const text = headingText(match[2])
    if (!text) continue
    headings.push({
      depth: match[1].length as 2 | 3,
      id: makeId(text),
      text,
    })
  }

  return headings
}

export function buildHeadingTree(headings: FlatHeading[]): HeadingNode[] {
  const roots: HeadingNode[] = []
  let currentH2: HeadingNode | null = null

  for (const heading of headings) {
    const node: HeadingNode = { id: heading.id, text: heading.text, children: [] }
    if (heading.depth === 2) {
      roots.push(node)
      currentH2 = node
    } else if (currentH2) {
      currentH2.children.push(node)
    } else {
      roots.push(node)
    }
  }

  return roots
}
