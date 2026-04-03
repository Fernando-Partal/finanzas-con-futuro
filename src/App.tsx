import { useState } from 'react'
import './App.css'
import Minigame1 from './minigame1'
import MinigameNeedVsDesire from './minigameNeedVsDesire'
import MinigameHowMuchCosts from './minigameHowMuchCosts'
import MinigameSavingsGoal from './minigameSavingsGoal'
import MinigameCompareOffers from './minigameCompareOffers'

type Screen =
  | 'mapa'
  | 'minijuego1'
  | 'minijuegoNivel1'
  | 'minijuegoNivel2'
  | 'minijuegoNivel3'
  | 'minijuegoNivel4'

type Level = {
  id: number
  title: string
  subtitle: string
  status: 'locked' | 'available'
}

const LEVELS: Level[] = [
  { id: 1, title: 'Necesidad vs Deseo', subtitle: 'Clasifica productos', status: 'available' },
  { id: 2, title: 'Cuanto cuesta', subtitle: 'Estimacion de precios', status: 'available' },
  { id: 3, title: 'Ahorro con objetivo', subtitle: 'Planifica semanas', status: 'available' },
  { id: 4, title: 'Comparar ofertas', subtitle: 'Elige la mejor compra', status: 'available' },
  { id: 5, title: 'Cambio correcto', subtitle: 'Vista cajero', status: 'available' },
]

function App() {
  const [screen, setScreen] = useState<Screen>('mapa')

  if (screen === 'minijuego1') {
    return <Minigame1 onBack={() => setScreen('mapa')} />
  }

  if (screen === 'minijuegoNivel1') {
    return <MinigameNeedVsDesire onBack={() => setScreen('mapa')} />
  }

  if (screen === 'minijuegoNivel2') {
    return <MinigameHowMuchCosts onBack={() => setScreen('mapa')} />
  }

  if (screen === 'minijuegoNivel3') {
    return <MinigameSavingsGoal onBack={() => setScreen('mapa')} />
  }

  if (screen === 'minijuegoNivel4') {
    return <MinigameCompareOffers onBack={() => setScreen('mapa')} />
  }

  return (
    <main className="app app-map">
      <section className="panel panel-map">
        <header className="app-header">
          <p className="kicker">Ruta de aprendizaje</p>
          <h1 className="brand-title">Finanzas con Futuro</h1>
          <p className="lead">Completa los niveles en orden. Ya puedes jugar del Nivel 1 al 5.</p>
        </header>

        <div className="level-map" role="list" aria-label="Mapa de niveles">
          <div className="map-sky" />
          <div className="map-cloud cloud-1" />
          <div className="map-cloud cloud-2" />
          <div className="map-cloud cloud-3" />
          <div className="map-land map-land-top" />
          <div className="map-land map-land-bottom" />
          <div className="map-bush map-bush-1" />
          <div className="map-bush map-bush-2" />
          <div className="map-bush map-bush-3" />
          <div className="map-road" />
          <div className="map-coin coin-1">$</div>
          <div className="map-coin coin-2">$</div>
          <div className="map-coin coin-3">$</div>

          <div className="map-landmark map-home">Casa</div>
          <div className="map-landmark map-goal">Super</div>

          {LEVELS.map((level) => {
            const isAvailable = level.status === 'available'

            return (
              <article key={level.id} role="listitem" className={`level-stop level-${level.id}`}>
                <button
                  type="button"
                  className={`level-node ${isAvailable ? 'is-available' : 'is-locked'}`}
                  onClick={() => {
                    if (!isAvailable) return
                    if (level.id === 1) {
                      setScreen('minijuegoNivel1')
                      return
                    }
                    if (level.id === 2) {
                      setScreen('minijuegoNivel2')
                      return
                    }
                    if (level.id === 3) {
                      setScreen('minijuegoNivel3')
                      return
                    }
                    if (level.id === 4) {
                      setScreen('minijuegoNivel4')
                      return
                    }
                    if (level.id === 5) {
                      setScreen('minijuego1')
                    }
                  }}
                  disabled={!isAvailable}
                  aria-label={`Nivel ${level.id}: ${level.title}`}
                >
                  {level.id}
                </button>
                <div className="level-meta">
                  <strong>{level.title}</strong>
                  <span>{level.subtitle}</span>
                </div>
              </article>
            )
          })}
        </div>

        <div className="actions-row">
          <button className="secondary" onClick={() => setScreen('minijuegoNivel1')}>
            Jugar nivel 1
          </button>
          <button className="secondary" onClick={() => setScreen('minijuegoNivel2')}>
            Jugar nivel 2
          </button>
          <button className="secondary" onClick={() => setScreen('minijuegoNivel3')}>
            Jugar nivel 3
          </button>
          <button className="secondary" onClick={() => setScreen('minijuegoNivel4')}>
            Jugar nivel 4
          </button>
          <button className="primary" onClick={() => setScreen('minijuego1')}>
            Jugar nivel 5
          </button>
        </div>
      </section>
    </main>
  )
}

export default App
