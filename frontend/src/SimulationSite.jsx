import SimulationPage from './pages/SimulationPage.jsx'

const journey = [
  'Inquiry',
  'Design approval',
  'Down payment',
  'Job ticket',
  'Paid-first queue',
  'Stock alert',
  'Production',
  'Live tracking',
  'Quality check',
  'Delivery / pickup',
]

const differences = [
  {
    title: 'Order records',
    asIs: 'Owner records orders from memory or in a notebook.',
    toBe: 'Order details are saved in the system with a pending job ticket.',
  },
  {
    title: 'Down-payment priority',
    asIs: 'Owner remembers which customer paid the down payment first.',
    toBe: 'The first customer to pay is next in line, based on when the down payment was received.',
  },
  {
    title: 'Stock checks',
    asIs: 'Materials are checked manually; work stops if stock is short.',
    toBe: 'The system checks reorder points, raises low-stock alerts, and records supplier lead time.',
  },
  {
    title: 'Progress updates',
    asIs: 'The owner asks workers for each order’s status.',
    toBe: 'Workers update the tracking board; the owner checks progress on the dashboard.',
  },
  {
    title: 'Quality and completion',
    asIs: 'Workers check the print and return incorrect work for rework.',
    toBe: 'Quality results are tracked; passed orders are marked completed and packed.',
  },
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
          <p className="simulation-site-intro">Explore the shop’s current manual workflow beside the proposed system-supported process. See which tasks become digital, and how the first customer to pay a down payment gets priority.</p>
          <div className="simulation-site-tags"><span>Manual AS-IS</span><span>Digital TO-BE</span><span>Down-payment priority</span></div>
        </div>

        <aside className="simulation-site-journey" aria-label="Order process overview">
          <div className="simulation-site-journey-heading"><span>THE ORDER JOURNEY</span><strong>From inquiry to pickup</strong></div>
          <ol>{journey.map((stage, index) => <li key={stage}><span>{String(index + 1).padStart(2, '0')}</span><strong>{stage}</strong></li>)}</ol>
          <p>The parcel follows each stage; paid orders are prioritized by when the down payment is received.</p>
        </aside>
      </section>

      <section className="simulation-differences" aria-labelledby="simulation-differences-title">
        <div className="simulation-differences-heading">
          <span>DIGITALIZED PROCESS CHANGES</span>
          <h2 id="simulation-differences-title">What changes from AS-IS to TO-BE?</h2>
          <p>The proposed system replaces manual record-keeping and status checks with connected order, inventory, and production tracking.</p>
        </div>
        <div className="simulation-differences-grid">
          {differences.map((difference) => <article className="simulation-difference-card" key={difference.title}>
            <h3>{difference.title}</h3>
            <div className="simulation-difference-copy simulation-difference-as-is">
              <span>AS-IS · MANUAL</span>
              <p>{difference.asIs}</p>
            </div>
            <div className="simulation-difference-copy simulation-difference-to-be">
              <span>TO-BE · DIGITAL</span>
              <p>{difference.toBe}</p>
            </div>
          </article>)}
        </div>
      </section>

      <SimulationPage />

      <footer className="simulation-site-footer">
        <span>PROCESS STUDY · CUSTOM SEW &amp; PRINTS CEBU</span>
        <p>Steps are based on the provided AS-IS and TO-BE diagrams. This visualization does not claim measured time savings or throughput results.</p>
      </footer>
    </div>
  </main>
}
