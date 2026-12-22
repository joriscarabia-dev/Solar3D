import { useCallback, useEffect, useRef, useState } from 'react'
import SolarCanvas from './components/SolarCanvas.jsx'
import { getGrowthStage } from './simulation/growth.js'

const numberFormat = new Intl.NumberFormat('fr-FR')
const INITIAL_STATS = { atoms: 0, branches: 0, fps: 0 }

export default function App() {
  const sceneRef = useRef(null)
  const toastTimerRef = useRef(null)
  const [growth, setGrowth] = useState(0)
  const [stats, setStats] = useState(INITIAL_STATS)
  const [paused, setPaused] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)
  const [toast, setToast] = useState('')
  const [attempt, setAttempt] = useState(0)
  const stage = getGrowthStage(growth)
  const percentage = Math.min(100, Math.floor(growth * 100))

  const showToast = useCallback((message) => {
    window.clearTimeout(toastTimerRef.current)
    setToast(message)
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), [])

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setInfoOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  const handleStats = useCallback((nextStats) => {
    setGrowth(nextStats.growth)
    setStats(nextStats)
  }, [])

  const handleReady = useCallback(() => {
    setReady(true)
    setError(null)
  }, [])

  const handleError = useCallback((message) => {
    setError(message)
    setReady(false)
  }, [])

  const handleErupt = useCallback(() => {
    setPaused(false)
    sceneRef.current?.setPaused(false)
    showToast('Éruption solaire déclenchée')
  }, [showToast])

  const erupt = useCallback(() => {
    sceneRef.current?.erupt()
  }, [])

  const regenerate = useCallback(() => {
    setPaused(false)
    setGrowth(0)
    setStats(INITIAL_STATS)
    sceneRef.current?.setPaused(false)
    sceneRef.current?.regenerate()
    showToast('Nouvel organisme généré')
  }, [showToast])

  const togglePause = useCallback(() => setPaused((value) => !value), [])

  const retry = useCallback(() => {
    setError(null)
    setReady(false)
    setGrowth(0)
    setStats(INITIAL_STATS)
    setAttempt((value) => value + 1)
  }, [])

  useEffect(() => {
    const handleKeyboard = (event) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(event.target.tagName)) return
      if (event.code === 'Space') {
        event.preventDefault()
        togglePause()
      } else if (event.key.toLowerCase() === 'e') {
        erupt()
      } else if (event.key.toLowerCase() === 'r') {
        regenerate()
      }
    }
    window.addEventListener('keydown', handleKeyboard)
    return () => window.removeEventListener('keydown', handleKeyboard)
  }, [erupt, regenerate, togglePause])

  return (
    <main className="app-shell">
      <SolarCanvas
        ref={sceneRef}
        paused={paused}
        attempt={attempt}
        onReady={handleReady}
        onStats={handleStats}
        onError={handleError}
        onErupt={handleErupt}
      />
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <header className="hud header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true"><i /></span>
          <div>
            <p className="eyebrow">LANIAKEON · EXPÉRIENCE 01</p>
            <h1>HELIOS <span>ORGANIC</span></h1>
          </div>
        </div>
        <button
          id="btn-info"
          className="icon-button"
          type="button"
          aria-label={infoOpen ? 'Masquer les informations' : 'Afficher les informations'}
          aria-expanded={infoOpen}
          aria-controls="info-panel"
          onClick={() => setInfoOpen((value) => !value)}
        >
          i
        </button>
      </header>

      <section className="growth-panel hud" aria-label="Progression de la croissance">
        <div className="growth-heading">
          <div>
            <p className="eyebrow">CROISSANCE BIOLOGIQUE</p>
            <h2 id="stage-name" aria-live="polite">{stage.name}</h2>
          </div>
          <span className="growth-value">{percentage}<span>%</span></span>
        </div>
        <div
          className="growth-track"
          role="progressbar"
          aria-label="Croissance de l’organisme"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
        >
          <div id="growth-progress" style={{ transform: `scaleX(${growth})` }} />
        </div>
        <p className="stage-detail">{stage.detail}</p>
      </section>

      <aside id="info-panel" className="info-panel hud" hidden={!infoOpen} aria-label="Diagnostic de la simulation">
        <div className="info-heading">
          <div>
            <p className="eyebrow">DIAGNOSTIC</p>
            <h2>Organisme stellaire</h2>
          </div>
          <button
            className="icon-button small"
            type="button"
            aria-label="Fermer les informations"
            onClick={() => setInfoOpen(false)}
          >
            ×
          </button>
        </div>
        <dl className="stats">
          <div><dt>Particules GPU</dt><dd>{numberFormat.format(stats.atoms)}</dd></div>
          <div><dt>Branches vivantes</dt><dd>{numberFormat.format(stats.branches)}</dd></div>
          <div><dt>Images / seconde</dt><dd>{stats.fps || '—'}</dd></div>
          <div><dt>Rendu</dt><dd>WebGL · local</dd></div>
        </dl>
        <div className="info-copy">
          <p>Chaque filament naît après son parent. Le plasma suit des couronnes hélicoïdales, se ramifie puis repousse les limites du champ magnétique.</p>
          <p><strong>Glissez</strong> pour orbiter, <strong>pincez</strong> pour zoomer et <strong>touchez le soleil</strong> pour provoquer une éruption localisée.</p>
          <p className="shortcuts">Espace : pause · E : éruption · R : régénérer</p>
        </div>
      </aside>

      <div id="toast" className={`toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>

      <footer className="controls-wrap hud">
        <p className="gesture-hint">GLISSER POUR ORBITER <span>·</span> PINÇER POUR ZOOMER <span>·</span> TOUCHER POUR ÉRUPTER</p>
        <nav className="controls" aria-label="Commandes de la simulation">
          <button
            className="control-button"
            type="button"
            aria-label={paused ? 'Reprendre la simulation' : 'Mettre la simulation en pause'}
            aria-pressed={paused}
            aria-keyshortcuts="Space"
            onClick={togglePause}
          >
            <span className="button-icon" aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
            <span>{paused ? 'Reprendre' : 'Pause'}</span>
          </button>
          <button
            className="control-button primary"
            type="button"
            aria-label="Déclencher une éruption solaire"
            aria-keyshortcuts="E"
            onClick={erupt}
          >
            <span className="button-icon erupt-icon" aria-hidden="true">✦</span>
            <span>Éruption</span>
          </button>
          <button
            className="control-button"
            type="button"
            aria-label="Régénérer un nouvel organisme solaire"
            aria-keyshortcuts="R"
            onClick={regenerate}
          >
            <span className="button-icon" aria-hidden="true">↻</span>
            <span>Régénérer</span>
          </button>
        </nav>
      </footer>

      <section className={`loading ${ready || error ? 'is-hidden' : ''}`} aria-label="Chargement de la simulation" aria-hidden={ready || Boolean(error)}>
        <div className="loading-content">
          <div className="loader" aria-hidden="true"><i /><i /><i /></div>
          <p className="eyebrow">LANIAKEON SOLAR</p>
          <h2>Faire naître l’organisme</h2>
          <p>{growth > 0 ? stage.detail : 'Initialisation du champ magnétique…'}</p>
        </div>
      </section>

      <section className="fatal" hidden={!error} role="alert" aria-label="Rendu indisponible">
        <div className="fatal-content">
          <p className="eyebrow">RENDU INDISPONIBLE</p>
          <h2>Le WebGL ne répond pas</h2>
          <p>{error || 'Activez l’accélération graphique puis rouvrez l’application.'}</p>
          <button className="control-button primary" type="button" onClick={retry}>Réessayer</button>
        </div>
      </section>
    </main>
  )
}
