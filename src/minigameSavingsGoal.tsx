import { useMemo, useState } from 'react'
import BackButton from './components/BackButton'
import ProgressDots from './components/ProgressDots'
import FeedbackMessage from './components/FeedbackMessage'
import GameSummary from './components/GameSummary'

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
  onComplete: (score: number, aciertos: number, errores: number) => void
}

function MinigameSavingsGoal({ onBack, onComplete }: MinigameSavingsGoalProps) {
  const [sessionGoals, setSessionGoals] = useState(() => pickGoalsSession())
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | 'neutral'>('neutral')
  const [results, setResults] = useState<('correct' | 'incorrect' | null)[]>(
    () => Array.from({ length: ROUND_COUNT }, () => null),
  )

  const currentGoal = sessionGoals[roundIndex]
  const finished = roundIndex >= sessionGoals.length

  const correctWeeks = currentGoal ? requiredWeeks(currentGoal) : 0
  const roundOptions = useMemo(() => (currentGoal ? optionsFor(correctWeeks) : []), [currentGoal, correctWeeks])

  const progressPercent = currentGoal ? Math.min(100, (currentGoal.weeklySaveEur / currentGoal.costEur) * 100 * 4) : 0

  const answer = (weeks: number) => {
    if (!currentGoal || selected !== null) return

    setSelected(weeks)
    const newResults = [...results]
    if (weeks === correctWeeks) {
      setScore((prev) => prev + 4)
      setAciertos((prev) => prev + 1)
      setFeedback(`Correcto. Puedes comprar ${currentGoal.name} en ${correctWeeks} semanas.`)
      setFeedbackType('correct')
      newResults[roundIndex] = 'correct'
    } else {
      setErrores((prev) => prev + 1)
      const diff = Math.abs(weeks - correctWeeks)
      setFeedback(`Incorrecto. Te faltarian ${diff} semanas. Respuesta: ${correctWeeks}.`)
      setFeedbackType('incorrect')
      newResults[roundIndex] = 'incorrect'
    }
    setResults(newResults)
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
    setFeedbackType('neutral')
    setResults(Array.from({ length: ROUND_COUNT }, () => null))
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center px-4 py-6"
      style={{ background: 'linear-gradient(180deg, #eefad9 0%, #d7f0a9 50%, #c6e890 100%)' }}
    >
      <BackButton onClick={onBack} />

      <div className="w-full max-w-3xl mx-auto mt-10">
        <header className="text-center mb-4">
          <p className="text-xs tracking-widest uppercase font-extrabold text-forest-500 m-0">Nivel 3</p>
          <h1 className="text-2xl font-extrabold text-forest-900 m-0" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
            Ahorro con objetivo
          </h1>
        </header>

        <ProgressDots total={ROUND_COUNT} current={roundIndex} results={results} />

        {finished ? (
          <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <GameSummary
              score={score}
              aciertos={aciertos}
              errores={errores}
              onComplete={() => onComplete(score, aciertos, errores)}
              onRestart={restart}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 mt-6">
            {/* Goal card */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-lg w-full">
              <p className="text-sm text-forest-600 m-0 mb-2">
                Objetivo: <strong className="text-forest-900">{currentGoal.name}</strong>
              </p>
              <p className="text-sm text-forest-600 m-0 mb-3">
                Ahorras <strong className="text-forest-900">{currentGoal.weeklySaveEur} EUR</strong> cada semana
                para llegar a <strong className="text-forest-900">{currentGoal.costEur} EUR</strong>.
              </p>

              {/* Savings progress bar */}
              <div className="w-full h-4 bg-forest-300/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-forest-400 to-forest-300 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-forest-500 mt-1">
                <span>0 EUR</span>
                <span>{currentGoal.costEur} EUR</span>
              </div>
            </div>

            <p className="text-base font-bold text-forest-900 m-0 text-center"
              style={{ fontFamily: "'Baloo 2', sans-serif" }}>
              ¿En cuantas semanas podras comprar {currentGoal.name}?
            </p>

            {/* Option buttons */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {roundOptions.map((weeks) => (
                <button
                  key={weeks}
                  type="button"
                  onClick={() => answer(weeks)}
                  disabled={selected !== null}
                  className={`py-4 px-3 rounded-2xl text-lg font-bold
                    bg-gradient-to-b from-sky-400 to-sky-600 text-white
                    shadow-md hover:scale-105 hover:shadow-lg active:scale-95
                    transition-all duration-150 cursor-pointer border-none
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                    ${selected === weeks ? 'ring-4 ring-white scale-105' : ''}`}
                  style={{ fontFamily: "'Baloo 2', sans-serif" }}
                >
                  {weeks} semanas
                </button>
              ))}
            </div>

            {feedback && <FeedbackMessage message={feedback} type={feedbackType} />}

            {selected !== null && (
              <button
                type="button"
                onClick={nextRound}
                className="px-8 py-3 bg-gradient-to-b from-gold-400 to-gold-500 text-forest-900
                  font-bold text-lg rounded-full shadow-lg
                  hover:scale-105 hover:shadow-xl active:scale-95
                  transition-all duration-150 cursor-pointer border-none"
                style={{ fontFamily: "'Baloo 2', sans-serif" }}
              >
                Siguiente
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

export default MinigameSavingsGoal
