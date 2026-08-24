import { ButtonLink } from '@/components/ui/button-link'
import { FAQGroup } from '@/components/ui/faq-group'
import { frequentlyAskedQuestions } from '@/content/home'

type FinalCTAProps = Readonly<{
  guideHref?: string
}>

export function FAQSection() {
  return (
    <section className="home-module" data-module="faq" data-testid="home-module">
      <div className="home-module__inner home-faq">
        <div className="home-section-heading">
          <p className="home-eyebrow">Common questions</p>
          <h2>Corsair Cove FAQ</h2>
          <p>Short answers that preserve the limits of currently verified material.</p>
        </div>
        <FAQGroup items={[...frequentlyAskedQuestions]} />
      </div>
    </section>
  )
}

export function FinalCTA({ guideHref }: FinalCTAProps) {
  return (
    <section className="home-module home-final-cta" data-module="final-cta" data-testid="home-module">
      <div className="home-module__inner home-final-cta__inner">
        <div>
          <p className="home-eyebrow">Start with the complete loop</p>
          <h2>Build a haven that can support its first voyage</h2>
          <p>Follow the published beginner guide from Pirate Camp basics to Golden City preparation.</p>
        </div>
        {guideHref ? <ButtonLink href={guideHref}>Read the Beginner Guide</ButtonLink> : null}
      </div>
    </section>
  )
}
