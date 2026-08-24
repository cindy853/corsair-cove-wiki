import { describe, expect, it } from 'vitest'

import { validateArticleMdx } from './mdx-pipeline'

describe('validated editorial MDX pipeline', () => {
  it('accepts every approved editorial component with static validated props', () => {
    expect(() => validateArticleMdx(`
## Approved content

<Callout type="verified-note" title="Verified note">
  Local verified copy.
</Callout>

<DataTable caption="Checks">

| Check | Result |
| --- | --- |
| Route | Ready |

</DataTable>

<Figure src="/images/screenshots/steam-screenshot-01.jpg" alt="Settlement view" width="1920" height="1080" caption="Official screenshot" />

<Steps>

### First step

Build a stable route.

</Steps>

<FAQGroup>

### Is this verified?

Yes, against the cited source.

</FAQGroup>

<RelatedLink href="/wiki/">Browse the wiki index</RelatedLink>
`, 'approved.mdx')).not.toThrow()
  })

  it.each([
    ['unknown component', '<PromoBanner />'],
    ['JavaScript expression', '## Unsafe {process.env.SECRET}'],
    ['module export', 'export const unsafe = true'],
    ['unsafe related URL', '<RelatedLink href="javascript:alert(1)">Bad</RelatedLink>'],
    ['missing Figure alt', '<Figure src="/images/example.jpg" width="10" height="10" />'],
  ])('rejects %s', (_label, source) => {
    expect(() => validateArticleMdx(source, 'invalid.mdx')).toThrow()
  })
})
