import { compileSync, runSync } from '@mdx-js/mdx'
import type { MDXContent } from 'mdx/types'
import * as runtime from 'react/jsx-runtime'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'

type MdxNode = Readonly<{
  attributes?: readonly MdxAttribute[]
  children?: readonly MdxNode[]
  depth?: number
  name?: string | null
  type: string
  url?: string
  value?: string
}>

type MdxAttribute = Readonly<{
  name?: string
  type: string
  value?: unknown
}>

const APPROVED_COMPONENTS = new Set([
  'Callout', 'DataTable', 'Figure', 'Steps', 'FAQGroup', 'RelatedLink',
])

const ALLOWED_NODE_TYPES = new Set([
  'root', 'yaml', 'heading', 'paragraph', 'text', 'link', 'strong', 'emphasis',
  'delete', 'inlineCode', 'break', 'table', 'tableRow', 'tableCell',
  'mdxJsxFlowElement', 'mdxJsxTextElement',
])

const CALLOUT_TYPES = new Set(['informational', 'tip', 'warning', 'verified-note'])
const LOCAL_IMAGE_PATTERN = /^\/images\/(?:[a-z0-9_-][a-z0-9._-]*\/)*[a-z0-9_-][a-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp)$/i

function safeHref(value: string): boolean {
  if (/^#[a-z0-9-]+$/.test(value)) return true
  if (/^\/(?!\/)(?:[a-z0-9#/?=&._~-]+)$/i.test(value)) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function staticAttributes(node: MdxNode, sourcePath: string): Map<string, string> {
  const attributes = new Map<string, string>()
  for (const attribute of node.attributes ?? []) {
    if (attribute.type !== 'mdxJsxAttribute' || !attribute.name || typeof attribute.value !== 'string') {
      throw new Error(`Approved MDX components require static string props: ${sourcePath}`)
    }
    if (attributes.has(attribute.name)) {
      throw new Error(`Duplicate MDX prop ${attribute.name}: ${sourcePath}`)
    }
    attributes.set(attribute.name, attribute.value)
  }
  return attributes
}

function validateProps(
  component: string,
  attributes: Map<string, string>,
  hasChildren: boolean,
  sourcePath: string,
) {
  const definitions: Record<string, Readonly<{ allowed: readonly string[]; required: readonly string[] }>> = {
    Callout: { allowed: ['type', 'title'], required: ['type', 'title'] },
    DataTable: { allowed: ['caption'], required: ['caption'] },
    Figure: {
      allowed: ['src', 'alt', 'width', 'height', 'caption', 'sizes'],
      required: ['src', 'alt', 'width', 'height'],
    },
    Steps: { allowed: ['title'], required: [] },
    FAQGroup: { allowed: [], required: [] },
    RelatedLink: { allowed: ['href'], required: ['href'] },
  }
  const definition = definitions[component]
  for (const name of attributes.keys()) {
    if (!definition.allowed.includes(name)) {
      throw new Error(`${component} does not allow the MDX prop ${name}: ${sourcePath}`)
    }
  }
  for (const name of definition.required) {
    if (!attributes.get(name)?.trim()) {
      throw new Error(`${component} requires a nonempty ${name} prop: ${sourcePath}`)
    }
  }

  if (component === 'Callout' && !CALLOUT_TYPES.has(attributes.get('type') ?? '')) {
    throw new Error(`Callout type must be informational, tip, warning, or verified-note: ${sourcePath}`)
  }
  if (component === 'Figure') {
    if (!LOCAL_IMAGE_PATTERN.test(attributes.get('src') ?? '')) {
      throw new Error(`Figure src must be a canonical local raster image: ${sourcePath}`)
    }
    for (const dimension of ['width', 'height'] as const) {
      if (!/^[1-9]\d*$/.test(attributes.get(dimension) ?? '')) {
        throw new Error(`Figure ${dimension} must be a positive integer: ${sourcePath}`)
      }
    }
  }
  if (component === 'RelatedLink' && !safeHref(attributes.get('href') ?? '')) {
    throw new Error(`RelatedLink href is unsafe: ${sourcePath}`)
  }
  if (component === 'Figure' && hasChildren) {
    throw new Error(`Figure must be self-closing: ${sourcePath}`)
  }
  if (component !== 'Figure' && !hasChildren) {
    throw new Error(`${component} requires editorial content: ${sourcePath}`)
  }
}

function remarkValidateEditorialMdx(sourcePath: string) {
  return () => (tree: MdxNode) => {
    const visit = (node: MdxNode) => {
      if (!ALLOWED_NODE_TYPES.has(node.type)) {
        throw new Error(`MDX node ${node.type} is not approved: ${sourcePath}`)
      }
      if (node.type === 'heading' && node.depth !== 2 && node.depth !== 3) {
        throw new Error(`Article MDX headings must use H2 or H3: ${sourcePath}`)
      }
      if (node.type === 'link' && (!node.url || !safeHref(node.url))) {
        throw new Error(`Article MDX link is unsafe: ${sourcePath}`)
      }
      if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
        const component = node.name ?? ''
        if (!APPROVED_COMPONENTS.has(component)) {
          throw new Error(`MDX component ${component || '(fragment)'} is not approved: ${sourcePath}`)
        }
        validateProps(
          component,
          staticAttributes(node, sourcePath),
          Boolean(node.children?.some((child) => child.type !== 'text' || child.value?.trim())),
          sourcePath,
        )
      }
      node.children?.forEach(visit)
    }
    visit(tree)
  }
}

function compileArticleMdx(source: string, sourcePath: string) {
  return compileSync({ path: sourcePath, value: source }, {
    format: 'mdx',
    outputFormat: 'function-body',
    remarkPlugins: [remarkFrontmatter, remarkGfm, remarkValidateEditorialMdx(sourcePath)],
  })
}

export function validateArticleMdx(source: string, sourcePath: string): void {
  compileArticleMdx(source, sourcePath)
}

export function loadArticleMdxComponent(source: string, sourcePath: string): MDXContent {
  const code = compileArticleMdx(source, sourcePath)
  return runSync(code, { ...runtime, baseUrl: import.meta.url }).default
}
