import { describe, expect, it } from 'vitest'

import { buildHeadingTree, extractHeadings } from './heading-tree'

describe('buildHeadingTree', () => {
  it('nests an H3 beneath the H2 that precedes it', () => {
    expect(buildHeadingTree([
      { depth: 2, id: 'start', text: 'Start' },
      { depth: 3, id: 'controls', text: 'Controls' },
    ])).toEqual([
      {
        id: 'start',
        text: 'Start',
        children: [{ id: 'controls', text: 'Controls', children: [] }],
      },
    ])
  })
})

describe('extractHeadings', () => {
  it('assigns deterministic suffixes to duplicate heading IDs', () => {
    expect(extractHeadings('## Start Here\n\n### Start Here\n\n## Start Here')).toEqual([
      { depth: 2, id: 'start-here', text: 'Start Here' },
      { depth: 3, id: 'start-here-2', text: 'Start Here' },
      { depth: 2, id: 'start-here-3', text: 'Start Here' },
    ])
  })

  it('reserves every emitted ID when natural slugs contain numeric suffixes', () => {
    expect(extractHeadings('## A\n\n## A-2\n\n## A')).toEqual([
      { depth: 2, id: 'a', text: 'A' },
      { depth: 2, id: 'a-2', text: 'A-2' },
      { depth: 2, id: 'a-3', text: 'A' },
    ])
  })

  it('ignores heading-like lines inside fenced code', () => {
    const source = [
      '## Visible',
      '',
      '```md',
      '## Hidden',
      '### Also hidden',
      '```',
      '',
      '### Visible child',
    ].join('\n')

    expect(extractHeadings(source)).toEqual([
      { depth: 2, id: 'visible', text: 'Visible' },
      { depth: 3, id: 'visible-child', text: 'Visible child' },
    ])
  })
})
