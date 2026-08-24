export function GameOverview() {
  return (
    <section
      className="home-module home-overview"
      data-module="game-overview"
      data-testid="home-module"
    >
      <div className="home-module__inner home-overview__grid">
        <div className="home-section-heading">
          <p className="home-eyebrow">Game overview</p>
          <h2>A settlement and its fleet share one economy</h2>
        </div>
        <div className="home-overview__copy">
          <p>
            Corsair Cove joins vertical settlement building to seafaring exploration. Pirate Camps,
            Connections, workers, Fetchers, storage, and production keep the haven operating.
          </p>
          <p>
            Ships require an assigned Captain and Crew. Crew comes from the settlement population.
            Voyages can move progression forward, but the home economy still has to supply essential
            jobs while the ship is away.
          </p>
        </div>
      </div>
    </section>
  )
}

export default GameOverview
