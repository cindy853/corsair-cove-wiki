import { journeySteps } from '@/content/home'

export function JourneySection() {
  return (
    <section className="home-module home-journey" data-module="journey" data-testid="home-module">
      <div className="home-module__inner">
        <div className="home-section-heading">
          <p className="home-eyebrow">Recommended reading path</p>
          <h2>From first camp to the Golden City</h2>
          <p>Use this sequence as an editorial route through the wiki, not as a fixed game timer.</p>
        </div>
        <ol className="home-journey__list">
          {journeySteps.map((step, index) => (
            <li data-testid="journey-step" key={step.title}>
              <span aria-hidden="true" className="home-journey__number">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default JourneySection
