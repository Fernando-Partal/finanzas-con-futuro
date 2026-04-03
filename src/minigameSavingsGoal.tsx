import { useMemo, useState } from 'react'

type Goal = {
  id: string
  name: string
  costEur: number
  weeklySaveEur: number
}

const GOALS: Goal[] = [
  { id: 'bici', name: 'Bici', costEur: 60, weeklySaveEur: 5 },
  { id: 'balon', name: 'Balon', costEur: 24, weeklySaveEur: 4 },
  { id: 'libro', name: 'Libro', costEur: 18, weeklySaveEur: 3 },
  { id: 'auriculares', name: 'Auriculares', costEur: 40, weeklySaveEur: 5 },
  { id: 'mochila', name: 'Mochila', costEur: 35, weeklySaveEur: 5 },
  { id: 'patines', name: 'Patines', costEur: 48, weeklySaveEur: 6 },
]

const ROUND_COUNT = 5

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickGoalsSession(): Goal[] {
  return shuffle(GOALS).slice(0, ROUND_COUNT)
}

function requiredWeeks(goal: Goal): number {
  return Math.ceil(goal.costEur / goal.weeklySaveEur)
}

function optionsFor(correct: number): number[] {
  const values = [Math.max(1, correct - 2), Math.max(1, correct - 1), correct, correct + 2]
  const unique = [...new Set(values)]
  while (unique.length < 4) unique.push(unique[unique.length - 1] + 1)
  return shuffle(unique)
}

type MinigameSavingsGoalProps = {
  onBack: () => void
}

function MinigameSavingsGoal({ onBack }: MinigameSavingsGoalProps) {
  const [sessionGoals, setSessionGoals] = useState(() => pickGoalsSession())
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [feedback, setFeedback] = useState('')

  const currentGoal = sessionGoals[roundIndex]
  const finished = roundIndex >= sessionGoals.length

  const correctWeeks = currentGoal ? requiredWeeks(currentGoal) : 0
  const roundOptions = useMemo(() => (currentGoal ? optionsFor(correctWeeks) : []), [currentGoal, correctWeeks])

  const successRate = useMemo(() => {
    const total = aciertos + errores
    if (total === 0) return 0
    return Math.round((aciertos / total) * 100)
  }, [aciertos, errores])

  const progressPercent = currentGoal ? Math.min(100, (currentGoal.weeklySaveEur / currentGoal.costEur) * 100 * 4) : 0

  const answer = (weeks: number) => {
    if (!currentGoal || selected !== null) return

    setSelected(weeks)
    if (weeks === correctWeeks) {
      setScore((prev) => prev + 4)
      setAciertos((prev) => prev + 1)
      setFeedback(`Correcto. Puedes comprar ${currentGoal.name} en ${correctWeeks} semanas.`)
      return
    }

    setErrores((prev) => prev + 1)
    const diff = Math.abs(weeks - correctWeeks)
    setFeedback(`Incorrecto. Te faltarian ${diff} semanas. Respuesta: ${correctWeeks}.`)
  }

  const nextRound = () => {
    if (selected === null) return
    setSelected(null)
    setFeedback('')
    setRoundIndex((prev) => prev + 1)
  }

  const restart = () => {
    setSessionGoals(pickGoalsSession())
    setRoundIndex(0)
    setScore(0)
    setAciertos(0)
    setErrores(0)
    setSelected(null)
    setFeedback('')
  }

  return (
    <main className="app app-game">
      <section className="panel panel-game minigame-savings">
        <div className="savings-header">
          <h1>Ahorro con objetivo</h1>
          <div className="coin-score" aria-live="polite">
            <span>$</span>
            <strong>{score}</strong>
          </div>
        </div>

        {finished ? (
          <article className="game-card savings-summary">
            <h2>Sesion finalizada</h2>
            <p>Puntos: {score}</p>
            <p>Aciertos: {aciertos}</p>
            <p>Errores: {errores}</p>
            <p>Exito: {successRate}%</p>
            <div className="actions-row">
              <button type="button" className="primary" onClick={restart}>
                Jugar de nuevo
              </button>
              <button type="button" className="secondary" onClick={onBack}>
                Volver al mapa
              </button>
            </div>
          </article>
        ) : (
          <>
            <article className="savings-card">
              <p>
                Objetivo: <strong>{currentGoal.name}</strong>
              </p>
              <p>
                Ahorras <strong>{currentGoal.weeklySaveEur} EUR</strong> cada semana para llegar a{' '}
                <strong>{currentGoal.costEur} EUR</strong>.
              </p>

              <div className="savings-progress">
                <div className="savings-progress-fill" style={{ width: `${progressPercent}%` }} />
              </div>

              <div className="savings-scale">
                <span>0 EUR</span>
                <span>{Math.round(currentGoal.costEur / 3)} EUR</span>
                <span>{Math.round((currentGoal.costEur / 3) * 2)} EUR</span>
                <span>{currentGoal.costEur} EUR</span>
              </div>
            </article>

            <p className="savings-question">En cuantas semanas podras comprar {currentGoal.name}?</p>

            <div className="savings-options">
              {roundOptions.map((weeks) => (
                <button
                  key={weeks}
                  type="button"
                  className={`weeks-btn ${selected === weeks ? 'is-selected' : ''}`}
                  onClick={() => answer(weeks)}
                  disabled={selected !== null}
                >
                  {weeks} semanas
                </button>
              ))}
            </div>

            {feedback && <p className="feedback">{feedback}</p>}

            <div className="scoreboard" role="status" aria-live="polite">
              <span>Ronda: {roundIndex + 1} / {sessionGoals.length}</span>
              <span>Aciertos: {aciertos}</span>
              <span>Errores: {errores}</span>
            </div>

            <div className="actions-row">
              <button type="button" className="primary" onClick={nextRound} disabled={selected === null}>
                Validar y siguiente
              </button>
              <button type="button" className="secondary" onClick={onBack}>
                Volver al mapa
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default MinigameSavingsGoal
