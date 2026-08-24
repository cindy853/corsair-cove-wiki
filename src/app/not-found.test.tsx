import { screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderWithApp } from '@/test/render'

import RootLayout from './layout'
import NotFound from './not-found'

afterEach(() => vi.unstubAllEnvs())

describe('not-found route', () => {
  it('uses the shared main landmark without nesting or duplicating its target', async () => {
    vi.stubEnv('CORSAIR_COVE_SHELL_ARTICLES', '[]')
    const markup = renderToStaticMarkup(await RootLayout({ children: <NotFound /> }))

    renderWithApp(<div dangerouslySetInnerHTML={{ __html: markup }} />)

    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(document.querySelectorAll('#main-content')).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
  })
})
