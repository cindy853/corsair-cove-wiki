import { describe, expect, it } from 'vitest'

import { readShellArticleSummaries } from './shell-content'

describe('readShellArticleSummaries', () => {
  it('reads the published article fields used by the shared footer', () => {
    const serialized = JSON.stringify([{
      category: 'guides',
      draft: false,
      path: '/guides/how-to-play/',
      title: 'Corsair Cove Beginner Guide: How to Play',
    }])

    expect(readShellArticleSummaries(serialized)).toEqual([{
      category: 'guides',
      draft: false,
      path: '/guides/how-to-play/',
      title: 'Corsair Cove Beginner Guide: How to Play',
    }])
  })

  it.each([
    [undefined, /missing/i],
    ['not json', /valid json/i],
    [JSON.stringify([{ category: 'guides', draft: true, path: '/guides/draft/', title: 'Draft' }]), /published/i],
    [JSON.stringify([{ category: 'unknown', draft: false, path: '/unknown/page/', title: 'Unknown' }]), /category/i],
    [JSON.stringify([{ category: 'guides', draft: false, path: '/guides/no-trailing-slash', title: 'Guide' }]), /canonical/i],
  ])('rejects invalid serialized shell content: %s', (serialized, expectedMessage) => {
    expect(() => readShellArticleSummaries(serialized)).toThrow(expectedMessage)
  })
})
