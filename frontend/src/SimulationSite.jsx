import SimulationPage from './pages/SimulationPage.jsx'

const journey = [
  'Inquiry',
  'Design',
  'Payment',
  'Job ticket',
  'Materials',
  'Production',
  'Tracking',
  'Quality',
  'Delivery',
]

export default function SimulationSite() {
  return <main className="standalone-simulation-site">
    <div className="simulation-site-shell">
      <header className="simulation-site-header">
        <a className="simulation-site-brand" href="./" aria-label="Custom Sew and Prints Cebu process simulation home">
          <span className="simulation-site-mark">S<span>P</span></span>
          <span><strong>Custom Sew &amp; Prints Cebu</strong><small>PROCESS VISUALIZATION</small></span>
        </a>
        <div className="simulation-site-badge"><i /> AS-IS / TO-BE STUDY</div>
      </header>

      <section className="simulation-site-hero" aria-labelledby="simulation-site-title">
        <div className="simulation-site-hero-copy">
          <p className="simulation-site-eyebrow"><span /> WORKFLOW EXPLORER <b>·</b> QUALITATIVE MODEL</p>
          <h1 id="simulation-site-title">A clearer path from<br /><em>order to delivery.</em></h1>
          <p className="simulation-site-intro">Explore the shop’s current manual workflow beside the proposed system-supported process. Follow an order through each stage and see where the steps change.</p>
          <div className="simulation-site-tags"><span>Current process</span><span>Proposed process</span><span>No estimated metrics</span></div>
        </div>

        <aside className="simulation-site-journey" aria-label="Order process overview">
          <div className="simulation-site-journey-heading"><span>THE ORDER JOURNEY</span><strong>From inquiry to pickup</strong></div>
          <ol>{journey.map((stage, index) => <li key={stage}><span>{String(index + 1).padStart(2, '0')}</span><strong>{stage}</strong></li>)}</ol>
          <p>The moving parcel marks the current point in the walkthrough.</p>
        </aside>
      </section>

      <SimulationPage />

      <footer className="simulation-site-footer">
        <span>PROCESS STUDY · CUSTOM SEW &amp; PRINTS CEBU</span>
        <p>Steps are based on the provided AS-IS and TO-BE diagrams. This visualization does not claim measured time savings or throughput results.</p>
      </footer>
    </div>
  </main>
}
