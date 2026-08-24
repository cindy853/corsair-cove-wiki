'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'

import { categories } from '@/content/categories'

export function MobileNavigation() {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)
  const restoreFocusRef = useRef(false)

  function closeMenu(restoreFocus: boolean) {
    restoreFocusRef.current = restoreFocus
    setOpen(false)
  }

  useEffect(() => {
    if (!open) {
      if (restoreFocusRef.current) {
        restoreFocusRef.current = false
        toggleRef.current?.focus()
      }
      return
    }

    const dialog = dialogRef.current
    if (!dialog) return
    const dialogElement: HTMLDivElement = dialog
    const previousOverflow = document.body.style.overflow
    const backgroundElements: Array<Readonly<{ element: Element; wasInert: boolean }>> = []
    let activeBranch: Element = dialogElement
    while (activeBranch.parentElement) {
      for (const sibling of activeBranch.parentElement.children) {
        if (sibling === activeBranch) continue
        backgroundElements.push({ element: sibling, wasInert: sibling.hasAttribute('inert') })
        sibling.setAttribute('inert', '')
      }
      activeBranch = activeBranch.parentElement
      if (activeBranch === document.body) break
    }

    document.body.style.overflow = 'hidden'
    firstLinkRef.current?.focus()

    const desktopMedia = window.matchMedia('(min-width: 72rem)')

    function containKeyboardFocus(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu(true)
        return
      }
      if (event.key !== 'Tab') return

      const controls = Array.from(dialogElement.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'))
      if (controls.length === 0) {
        event.preventDefault()
        dialogElement.focus()
        return
      }

      const firstControl = controls[0]
      const lastControl = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === firstControl) {
        event.preventDefault()
        lastControl.focus()
      } else if (!event.shiftKey && document.activeElement === lastControl) {
        event.preventDefault()
        firstControl.focus()
      }
    }

    function closeAtDesktop(event: MediaQueryListEvent | MediaQueryList) {
      if (event.matches) closeMenu(false)
    }

    document.addEventListener('keydown', containKeyboardFocus)
    desktopMedia.addEventListener('change', closeAtDesktop)
    closeAtDesktop(desktopMedia)
    return () => {
      document.body.style.overflow = previousOverflow
      for (const { element, wasInert } of backgroundElements) {
        if (!wasInert) element.removeAttribute('inert')
      }
      document.removeEventListener('keydown', containKeyboardFocus)
      desktopMedia.removeEventListener('change', closeAtDesktop)
    }
  }, [open])

  return (
    <div className="mobile-navigation">
      <button
        aria-controls={panelId}
        aria-expanded={open}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        className="mobile-navigation__toggle"
        onClick={() => open ? closeMenu(true) : setOpen(true)}
        ref={toggleRef}
        type="button"
      >
        <span aria-hidden="true">{open ? '×' : '☰'}</span>
      </button>
      {open ? (
        <div
          aria-label="Navigation menu"
          aria-modal="true"
          className="mobile-navigation__dialog"
          id={panelId}
          ref={dialogRef}
          role="dialog"
          tabIndex={-1}
        >
          <div
            aria-hidden="true"
            className="mobile-navigation__backdrop"
            onClick={() => closeMenu(true)}
          />
          <div className="mobile-navigation__panel">
            <button
              aria-label="Close navigation menu"
              className="mobile-navigation__close"
              onClick={() => closeMenu(true)}
              type="button"
            >
              <span aria-hidden="true">×</span>
            </button>
            <nav aria-label="Mobile wiki categories" className="mobile-navigation__links">
              {categories.map((category, index) => (
                <Link
                  href={`/#${category.key}`}
                  key={category.key}
                  onClick={() => closeMenu(false)}
                  ref={index === 0 ? firstLinkRef : undefined}
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default MobileNavigation
