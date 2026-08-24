'use client'

import type { KeyboardEvent } from 'react'

export type FAQItem = {
  answer: string
  question: string
}

type FAQGroupProps = {
  items: FAQItem[]
}

export function FAQGroup({ items }: FAQGroupProps) {
  const toggleDisclosureFromKeyboard = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return

    event.preventDefault()
    const disclosure = event.currentTarget.parentElement
    if (disclosure instanceof HTMLDetailsElement) {
      disclosure.open = !disclosure.open
    }
  }

  return (
    <div className="ui-faq-group">
      {items.map((item) => (
        <details key={item.question}>
          <summary onKeyDown={toggleDisclosureFromKeyboard}>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  )
}

export default FAQGroup
