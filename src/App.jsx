import { useState } from 'react'
import DistanceExplorer from './components/DistanceExplorer.jsx'
import SpectrumViewer from './components/SpectrumViewer.jsx'
import './styles.css'

const TABS = [
  { id: 'distances', label: 'Échelles de distances' },
  { id: 'spectres', label: 'Signatures spectrales' },
]

export default function App() {
  const [tab, setTab] = useState('distances')

  return (
    <div className="app">
      <header className="app-header">
        <h1>Solar-3D</h1>
        <p className="subtitle">
          Explorer l’Univers, de notre voisinage cosmique aux confins observables, et lire la lumière
          des étoiles comme un code-barres chimique.
        </p>
        <nav className="tabs">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? 'tab tab-active' : 'tab'}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main>{tab === 'distances' ? <DistanceExplorer /> : <SpectrumViewer />}</main>

      <footer className="app-footer">
        Application éducative — distances en échelle logarithmique, spectres simplifiés à but
        pédagogique.
      </footer>
    </div>
  )
}
