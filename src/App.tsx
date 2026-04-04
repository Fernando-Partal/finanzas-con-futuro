import { useState, useCallback } from 'react'
import Minigame1 from './minigame1'
import MinigameNeedVsDesire from './minigameNeedVsDesire'
import MinigameHowMuchCosts from './minigameHowMuchCosts'
import MinigameSavingsGoal from './minigameSavingsGoal'
import MinigameCompareOffers from './minigameCompareOffers'
import NarrativeScreen from './components/NarrativeScreen'
import FinalScreen from './components/FinalScreen'
import MapScreen from './components/MapScreen'

type LevelStatus = 'locked' | 'available' | 'completed'

type LevelProgress = {
  status: LevelStatus
  score: number
  aciertos: number
  errores: number
}

type GameProgress = Record<number, LevelProgress>

type AppState =
  | { screen: 'mapa' }
  | { screen: 'level'; levelId: number; phase: 'intro' | 'playing' | 'outro' }
  | { screen: 'final' }

type LevelDef = {
  id: number
  title: string
  subtitle: string
}

const LEVELS: LevelDef[] = [
  { id: 1, title: 'Necesidad vs Deseo', subtitle: 'Clasifica productos' },
  { id: 2, title: 'Cuanto cuesta', subtitle: 'Estimacion de precios' },
  { id: 3, title: 'Ahorro con objetivo', subtitle: 'Planifica semanas' },
  { id: 4, title: 'Comparar ofertas', subtitle: 'Elige la mejor compra' },
  { id: 5, title: 'Cambio correcto', subtitle: 'Vista cajero' },
]

function createInitialProgress(): GameProgress {
  const progress: GameProgress = {}
  for (const level of LEVELS) {
    progress[level.id] = {
      status: level.id === 1 ? 'available' : 'locked',
      score: 0,
      aciertos: 0,
      errores: 0,
    }
  }
  return progress
}

function App() {
  const [appState, setAppState] = useState<AppState>({ screen: 'mapa' })
  const [progress, setProgress] = useState<GameProgress>(createInitialProgress)
  // Track which level was just completed so MapScreen can animate Cerdito along the path
  const [mapAnimateFrom, setMapAnimateFrom] = useState<number | null>(null)

  const completeLevel = useCallback((levelId: number, score: number, aciertos: number, errores: number) => {
    setProgress((prev) => {
      const updated = { ...prev }
      updated[levelId] = { status: 'completed', score, aciertos, errores }
      const nextId = levelId + 1
      if (updated[nextId] && updated[nextId].status === 'locked') {
        updated[nextId] = { ...updated[nextId], status: 'available' }
      }
      return updated
    })
    setAppState({ screen: 'level', levelId, phase: 'outro' })
  }, [])

  const goToMap = useCallback(() => {
    setMapAnimateFrom(null)
    setAppState({ screen: 'mapa' })
  }, [])

  const startLevel = useCallback((levelId: number) => {
    setAppState({ screen: 'level', levelId, phase: 'intro' })
  }, [])

  const startPlaying = useCallback((levelId: number) => {
    setAppState({ screen: 'level', levelId, phase: 'playing' })
  }, [])

  const goToNextFromOutro = useCallback((currentLevelId: number) => {
    const nextId = currentLevelId + 1
    if (nextId <= LEVELS.length) {
      // Go to map so the Cerdito walks to the next level node before starting it
      setMapAnimateFrom(currentLevelId)
      setAppState({ screen: 'mapa' })
    } else {
      setAppState({ screen: 'final' })
    }
  }, [])

  const resetProgress = useCallback(() => {
    setProgress(createInitialProgress())
    setAppState({ screen: 'mapa' })
  }, [])

  // Narrative intro
  if (appState.screen === 'level' && appState.phase === 'intro') {
    return (
      <NarrativeScreen
        levelId={appState.levelId}
        variant="intro"
        onContinue={() => startPlaying(appState.levelId)}
        onBack={goToMap}
      />
    )
  }

  // Playing minigame
  if (appState.screen === 'level' && appState.phase === 'playing') {
    const levelId = appState.levelId
    const onBack = goToMap
    const onComplete = (score: number, aciertos: number, errores: number) => {
      completeLevel(levelId, score, aciertos, errores)
    }

    switch (levelId) {
      case 1:
        return <MinigameNeedVsDesire onBack={onBack} onComplete={onComplete} />
      case 2:
        return <MinigameHowMuchCosts onBack={onBack} onComplete={onComplete} />
      case 3:
        return <MinigameSavingsGoal onBack={onBack} onComplete={onComplete} />
      case 4:
        return <MinigameCompareOffers onBack={onBack} onComplete={onComplete} />
      case 5:
        return <Minigame1 onBack={onBack} onComplete={onComplete} />
      default:
        return null
    }
  }

  // Narrative outro
  if (appState.screen === 'level' && appState.phase === 'outro') {
    const levelId = appState.levelId
    const levelProgress = progress[levelId]
    return (
      <NarrativeScreen
        levelId={levelId}
        variant="outro"
        score={levelProgress.score}
        aciertos={levelProgress.aciertos}
        errores={levelProgress.errores}
        onContinue={() => goToNextFromOutro(levelId)}
        onBack={goToMap}
      />
    )
  }

  // Final celebration screen
  if (appState.screen === 'final') {
    const results: Record<number, { score: number; aciertos: number; errores: number }> = {}
    for (const level of LEVELS) {
      const lp = progress[level.id]
      if (lp.status === 'completed') {
        results[level.id] = { score: lp.score, aciertos: lp.aciertos, errores: lp.errores }
      }
    }
    return <FinalScreen results={results} onRestart={resetProgress} />
  }

  // Map screen
  return (
    <MapScreen
      levels={LEVELS}
      progress={progress}
      onStartLevel={(levelId) => {
        setMapAnimateFrom(null)
        startLevel(levelId)
      }}
      animateFromLevelId={mapAnimateFrom}
    />
  )
}

export default App
