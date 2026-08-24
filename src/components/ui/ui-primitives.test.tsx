import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Badge } from './badge'
import { ButtonLink } from './button-link'
import { DataTable, type DataTableColumn } from './data-table'
import { FAQGroup } from './faq-group'
import { MediaFigure } from './media-figure'
import { renderWithApp } from '@/test/render'

type Building = {
  name: string
  priority: string
}

const columns: DataTableColumn<Building>[] = [
  { id: 'name', header: 'Building', accessor: (building) => building.name },
  { id: 'priority', header: 'Priority', accessor: (building) => building.priority },
]

const rows: Building[] = [{ name: 'Harbor', priority: 'High' }]

describe('UI primitives', () => {
  it('renders an accessible captioned table', () => {
    renderWithApp(
      <DataTable caption="Building priorities" columns={columns} rows={rows} />,
    )

    expect(screen.getByRole('table', { name: 'Building priorities' })).toBeVisible()
    expect(screen.getAllByRole('columnheader')).toHaveLength(columns.length)
    expect(screen.getByRole('region', { name: 'Building priorities table' })).toBeVisible()
  })

  it('renders FAQ items as closed native disclosures that can be opened by keyboard', async () => {
    const user = userEvent.setup()
    renderWithApp(
      <FAQGroup items={[{ question: 'How do I start?', answer: 'Build a cove.' }]} />,
    )

    const summary = screen.getByText('How do I start?')
    const disclosure = summary.closest('details')

    expect(summary.tagName).toBe('SUMMARY')
    expect(disclosure).not.toHaveAttribute('open')
    expect(screen.getByText('Build a cove.')).not.toBeVisible()

    summary.focus()
    expect(summary).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(disclosure).toHaveAttribute('open')
    expect(screen.getByText('Build a cove.')).toBeVisible()

    await user.keyboard(' ')

    expect(disclosure).not.toHaveAttribute('open')
    expect(screen.getByText('Build a cove.')).not.toBeVisible()
  })

  it('uses internal navigation for site links', () => {
    renderWithApp(<ButtonLink href="/guides">Guides</ButtonLink>)

    expect(screen.getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/guides')
    expect(screen.getByRole('link', { name: 'Guides' })).not.toHaveAttribute('target')
  })

  it('marks external links for safe new-tab navigation', () => {
    renderWithApp(
      <ButtonLink external href="https://example.com">Reference</ButtonLink>,
    )

    expect(screen.getByRole('link', { name: 'Reference' })).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: 'Reference' })).toHaveAttribute(
      'rel',
      expect.stringContaining('noopener'),
    )
  })

  it('renders badge text with its status meaning', () => {
    renderWithApp(<Badge tone="success">Verified</Badge>)

    expect(screen.getByText('Verified')).toHaveAttribute('data-tone', 'success')
  })

  it('renders content media with alt text, dimensions, and caption', () => {
    renderWithApp(
      <MediaFigure
        src="/images/cove.png"
        alt="A cove under construction"
        width={800}
        height={450}
        caption="Early harbor layout"
      />,
    )

    expect(screen.getByRole('img', { name: 'A cove under construction' })).toHaveAttribute('width', '800')
    expect(screen.getByText('Early harbor layout')).toBeVisible()
  })

  it('renders fill media inside a stable aspect-ratio parent with a cover crop', () => {
    renderWithApp(
      <MediaFigure
        alt="A tropical cove"
        fill
        height={900}
        sizes="100vw"
        src="/images/cove.png"
        width={1600}
      />,
    )

    const image = screen.getByRole('img', { name: 'A tropical cove' })
    expect(image.closest('figure')).toHaveClass('ui-media-figure--fill')
    expect(image.parentElement).toHaveClass('ui-media-figure__frame')
    expect(image.parentElement).toHaveStyle({ aspectRatio: '1600 / 900' })
    expect(image).toHaveStyle({ objectFit: 'cover' })
    expect(image).not.toHaveAttribute('width')
    expect(image).not.toHaveAttribute('height')
  })

  it('rejects an empty alt for a content image', () => {
    expect(() => renderWithApp(<MediaFigure src="/images/cove.png" alt="" width={800} height={450} />)).toThrow(
      'MediaFigure requires nonempty alt text for content images.',
    )
  })
})
