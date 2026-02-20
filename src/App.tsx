import { useState } from 'react'
import './App.css'
import Minigame1 from './minigame1'

type Screen = 'menu' | 'minijuego1'

function App() {
  const [screen, setScreen] = useState<Screen>('menu')

  if (screen === 'minijuego1') {
    return <Minigame1 onBack={() => setScreen('menu')} />
  }

  return (
    <main className="app app-menu">
      <section className="panel panel-menu">
        <h1 className="brand-title">FINANZAS CON FUTURO</h1>

        <button className="primary" onClick={() => setScreen('minijuego1')}>
          Empezar Minijuego 1
        </button>
      </section>
    </main>
  )
}

export default App
