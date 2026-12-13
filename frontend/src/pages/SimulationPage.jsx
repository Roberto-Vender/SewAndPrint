import { lazy, Suspense, useEffect, useState } from 'react'

const ProcessScene = lazy(() => import('../components/ProcessScene.jsx'))

const steps = [
  {
    title: 'Customer inquiry',
    asIs: 'Customer inquires through Facebook or a referral.',
    toBe: 'Customer inquires through Facebook or a referral.',
  },
  {
    title: 'Reply and design approval',
    asIs: 'Owner replies, presents the design, and revises it if the customer does not approve.',
    toBe: 'Owner replies, presents the design, and revises it if the customer does not approve.',
  },
  {
    title: 'Down payment',
    asIs: 'Customer pays the down payment.',
    toBe: 'Customer pays the down payment.',
  },
  {
    title: 'Record the order',
    asIs: 'Owner records the order in memory or a notebook.',
    toBe: 'Owner enters the order and creates a pending job ticket.',
  },
  {
    title: 'Prioritize by down payment',
    asIs: 'The owner gives priority to the customer who paid the down payment first.',
    toBe: 'The system places paid orders in line by down-payment received time, so the first customer to pay is next, even if another order was entered earlier.',
  },
  {
    title: 'Check materials',
    asIs: 'Owner checks materials in memory or a notebook. If stock is short, production stops until stock arrives.',
    toBe: 'The system compares stock with the reorder point and raises an alert. The owner reorders with supplier lead time recorded.',
  },
  {
    title: 'Make the order',
    asIs: 'Tailors and workers sew, print, heat-press, or sublimate the order.',
    toBe: 'Tailors and workers follow the job ticket to sew, print, or heat-press the order.',
  },
  {
    title: 'Track production',
    asIs: 'Owner asks workers for the order status.',
    toBe: 'Workers update the stage on the tracking board; the owner can see status on the dashboard.',
  },
  {
    title: 'Quality check',
    asIs: 'Workers check whether the print is correct. Incorrect work is returned for rework.',
    toBe: 'Workers check quality. Failed checks go back for rework; passed orders are packed and marked completed.',
  },
  {
    title: 'Deliver and close',
    asIs: 'Customer receives the order by delivery or pickup and confirms satisfaction before the order closes.',
    toBe: 'Customer receives the order by delivery or pickup and confirms satisfaction before the order closes.',
  },
]

const flows = [
  {
    id: 'as-is',
    title: 'AS-IS',
    subtitle: 'Current manual process',
    descriptionKey: 'asIs',
    accent: 0xe9a66f,
    stations: [
      { label: 'Customer', kind: 'customer', personColor: 0x729bd0 },
      { label: 'Owner + notebook', kind: 'notebook', personColor: 0xe3a16b },
      { label: 'Manual stock check', kind: 'shelf' },
      { label: 'Workers', kind: 'workshop', personColor: 0x78a783 },
      { label: 'Delivery', kind: 'delivery' },
    ],
    stepMap: [0, 1, 0, 1, 1, 2, 3, 1, 3, 4],
  },
  {
    id: 'to-be',
    title: 'TO-BE',
    subtitle: 'Proposed system-supported process',
    descriptionKey: 'toBe',
    accent: 0x63b7e8,
    stations: [
      { label: 'Customer', kind: 'customer', personColor: 0x729bd0 },
      { label: 'Digital job ticket + paid-first queue', kind: 'ticket', personColor: 0x63b7e8 },
      { label: 'Digital stock alert', kind: 'alert' },
      { label: 'Workers', kind: 'digital-workshop', personColor: 0x78a783 },
      { label: 'Live tracking dashboard', kind: 'board', personColor: 0x78a783 },
      { label: 'Delivery', kind: 'delivery' },
    ],
    stepMap: [0, 1, 0, 1, 1, 2, 3, 4, 3, 5],
  },
]

export default function SimulationPage() {
  const [activeStep, setActiveStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playSpeed, setPlaySpeed] = useState(1)
  const [cameraView, setCameraView] = useState('overview')
  const [layout, setLayout] = useState('side-by-side')
  const [showLabels, setShowLabels] = useState(true)
  const [slowOrbit, setSlowOrbit] = useState(false)

  useEffect(() => {
    if (!isPlaying) return undefined
    const timer = window.setTimeout(() => {
      const nextStep = activeStep + 1
      setActiveStep(Math.min(nextStep, steps.length - 1))
      if (nextStep >= steps.length - 1) setIsPlaying(false)
    }, 2400 / playSpeed)
    return () => window.clearTimeout(timer)
  }, [activeStep, isPlaying, playSpeed])

  function play() {
    if (activeStep === steps.length - 1) setActiveStep(0)
    setIsPlaying(true)
  }

  function setStep(step) {
    setIsPlaying(false)
    setActiveStep(step)
  }

  function reset() {
    setIsPlaying(false)
    setActiveStep(0)
  }

  function runToEnd() {
    setIsPlaying(false)
    setActiveStep(steps.length - 1)
  }

  return <section className="process-simulation">
    <div className="simulation-console">
      <div className="simulation-controls">
        <div className="simulation-step-count">
          <span>AS-IS vs. TO-BE</span>
          <strong>Step {activeStep + 1} of {steps.length}</strong>
        </div>
        <div className="simulation-buttons">
          <button className="button button-outline" onClick={play} disabled={isPlaying}>Play</button>
          <button className="button button-outline" onClick={() => setIsPlaying(false)} disabled={!isPlaying}>Pause</button>
          <button className="button button-quiet" onClick={reset}>Reset</button>
          <button className="button button-primary" onClick={runToEnd}>Run to end</button>
        </div>
      </div>

      <div className="simulation-progress" role="progressbar" aria-label="Walkthrough progress" aria-valuemin="1" aria-valuemax={steps.length} aria-valuenow={activeStep + 1}>
        <span style={{ width: `${(activeStep + 1) / steps.length * 100}%` }} />
      </div>

      <div className="simulation-timeline">
        <label htmlFor="simulation-step-range">Process step</label>
        <input id="simulation-step-range" type="range" min="0" max={steps.length - 1} step="1" value={activeStep} onChange={(event) => setStep(Number(event.target.value))} />
        <span>{String(activeStep + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>
      </div>

      <div className="simulation-view-controls">
        <label>Animation
          <select value={playSpeed} onChange={(event) => setPlaySpeed(Number(event.target.value))}>
            <option value="0.5">Slow</option>
            <option value="1">Normal</option>
            <option value="2">Fast</option>
          </select>
        </label>
        <label>Camera
          <select value={cameraView} onChange={(event) => setCameraView(event.target.value)}>
            <option value="overview">Overview</option>
            <option value="top">Top-down</option>
          </select>
        </label>
        <label>Panels
          <select value={layout} onChange={(event) => setLayout(event.target.value)}>
            <option value="side-by-side">Side by side</option>
            <option value="stacked">Stacked</option>
          </select>
        </label>
        <label className="simulation-toggle"><input type="checkbox" checked={showLabels} onChange={(event) => setShowLabels(event.target.checked)} /> Labels</label>
        <label className="simulation-toggle"><input type="checkbox" checked={slowOrbit} onChange={(event) => setSlowOrbit(event.target.checked)} /> Slow orbit</label>
      </div>
    </div>

    <div className={`process-comparison ${layout === 'stacked' ? 'is-stacked' : ''}`}>
      {flows.map((flow) => <section className={`process-lane process-lane-${flow.id}`} key={flow.id}>
        <header className="process-lane-heading">
          <div><span>{flow.title}</span><h2>{flow.subtitle}</h2></div>
          <span className="simulation-active-stage">{flow.stations[flow.stepMap[activeStep]].label}</span>
        </header>
        <Suspense fallback={<div className="process-scene-loading">Loading interactive 3D scene…</div>}>
          <ProcessScene flow={flow} activeStep={activeStep} cameraView={cameraView} showLabels={showLabels} slowOrbit={slowOrbit} />
        </Suspense>
      </section>)}
    </div>

    <article className="simulation-current-step">
      <span className="simulation-current-number">{String(activeStep + 1).padStart(2, '0')}</span>
      <div className="simulation-step-copy">
        <small>CURRENT PROCESS STEP</small>
        <strong>{steps[activeStep].title}</strong>
      </div>
      <div className="simulation-step-detail">
        {flows.map((flow) => <div className={`simulation-detail-${flow.id}`} key={flow.id}>
          <span>{flow.title}</span>
          <p>{steps[activeStep][flow.descriptionKey]}</p>
        </div>)}
      </div>
    </article>

    <details className="simulation-step-list">
      <summary>View all process steps</summary>
      <div className="simulation-step-list-items">
        {steps.map((step, index) => <button className={index === activeStep ? 'is-active' : ''} key={step.title} onClick={() => setStep(index)} aria-pressed={index === activeStep}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <strong>{step.title}</strong>
        </button>)}
      </div>
    </details>

    <p className="simulation-note">This is an animated, qualitative walkthrough based on the supplied process diagrams. It does not use estimated order volumes, processing times, or performance results. Drag either 3D scene to orbit; scroll to zoom.</p>
  </section>
}
