import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './theme.css'
import './system.css'
import './palette.css'
import './simulation-site.css'
import SimulationSite from './SimulationSite.jsx'
import { designColors } from './designColors.js'

Object.entries(designColors).forEach(([name, value]) => {
  document.documentElement.style.setProperty(name, value)
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SimulationSite />
  </StrictMode>,
)
