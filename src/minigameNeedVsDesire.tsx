import { useMemo, useState } from 'react'
import BackButton from './components/BackButton'
import ProgressDots from './components/ProgressDots'
import FeedbackMessage from './components/FeedbackMessage'
import GameSummary from './components/GameSummary'

type Category = 'necesidad' | 'deseo'

type Product = {
  id: string
  name: string
  icon: string
  category: Category
}

const PRODUCT_POOL: Product[] = [
  { id: 'pan', name: 'Pan', icon: '🍞', category: 'necesidad' },
  { id: 'leche', name: 'Leche', icon: '🥛', category: 'necesidad' },
  { id: 'cuaderno', name: 'Cuaderno', icon: '📕', category: 'necesidad' },
  { id: 'fruta', name: 'Fruta', icon: '🍎', category: 'necesidad' },
  { id: 'zapatos', name: 'Zapatos', icon: '👟', category: 'necesidad' },
  { id: 'juguete', name: 'Juguete', icon: '🤖', category: 'deseo' },
  { id: 'bicicleta', name: 'Bicicleta', icon: '🚲', category: 'deseo' },
  { id: 'tablet', name: 'Tablet', icon: '📱', category: 'deseo' },
  { id: 'videojuego', name: 'Videojuego', icon: '🎮', category: 'deseo' },
  { id: 'patines', name: 'Patines', icon: '🛼', category: 'deseo' },
]

const ROUND_COUNT = 6

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickSessionProducts(): Product[] {
  return shuffle(PRODUCT_POOL).slice(0, ROUND_COUNT)
}

type MinigameNeedVsDesireProps = {
  onBack: () => void
  onComplete: (score: number, aciertos: number, errores: number) => void
}

function MinigameNeedVsDesire({ onBack, onComplete }: MinigameNeedVsDesireProps) {
  const [products, setProducts] = useState<Product[]>(() => pickSessionProducts())
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | 'neutral'>('neutral')
  const [roundResolved, setRoundResolved] = useState(false)
  const [results, setResults] = useState<('correct' | 'incorrect' | null)[]>(
    () => Array.from({ length: ROUND_COUNT }, () => null),
  )

  const currentProduct = products[roundIndex]
  const isFinished = roundIndex >= products.length

  const successRate = useMemo(() => {
    const total = aciertos + errores
    if (total === 0) return 0
    return Math.round((aciertos / total) * 100)
  }, [aciertos, errores])

  void successRate

  const validateAnswer = (choice: Category) => {
    if (!currentProduct || roundResolved) return

    const isCorrect = choice === currentProduct.category
    const newResults = [...results]
    if (isCorrect) {
      setScore((prev) => prev + 10)
      setAciertos((prev) => prev + 1)
      setFeedback(`Correcto. ${currentProduct.name} es una ${currentProduct.category}.`)
      setFeedbackType('correct')
      newResults[roundIndex] = 'correct'
    } else {
      setErrores((prev) => prev + 1)
      setFeedback(`Incorrecto. ${currentProduct.name} va en ${currentProduct.category}.`)
      setFeedbackType('incorrect')
      newResults[roundIndex] = 'incorrect'
    }
    setResults(newResults)
    setRoundResolved(true)
  }

  const moveNext = () => {
    if (!roundResolved) return
    setRoundResolved(false)
    setFeedback('')
    setRoundIndex((prev) => prev + 1)
  }

  const restart = () => {
    setProducts(pickSessionProducts())
    setRoundIndex(0)
    setScore(0)
    setAciertos(0)
    setErrores(0)
    setFeedback('')
    setFeedbackType('neutral')
    setRoundResolved(false)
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
          <p className="text-xs tracking-widest uppercase font-extrabold text-forest-500 m-0">Nivel 1</p>
          <h1 className="text-2xl font-extrabold text-forest-900 m-0" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
            Necesidad o deseo
          </h1>
        </header>

        <ProgressDots total={ROUND_COUNT} current={roundIndex} results={results} />

        {isFinished ? (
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
            {/* Current product card */}
            <div
              className={`bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg text-center w-full
                transition-transform duration-200 ${roundResolved ? 'opacity-70' : ''}`}
              draggable={!roundResolved}
              onDragStart={(event) => event.dataTransfer.setData('text/plain', currentProduct.id)}
            >
              <span className="text-6xl block mb-2">{currentProduct.icon}</span>
              <strong className="text-xl text-forest-900" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
                {currentProduct.name}
              </strong>
              <p className="text-sm text-forest-600 mt-1 mb-0">¿Es una necesidad o un deseo?</p>
            </div>

            {/* Choice buttons */}
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={() => validateAnswer('necesidad')}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => validateAnswer('necesidad')}
                disabled={roundResolved}
                className="py-4 px-3 rounded-2xl text-base font-bold
                  bg-gradient-to-b from-forest-300 to-forest-500 text-white
                  shadow-md hover:scale-105 hover:shadow-lg active:scale-95
                  transition-all duration-150 cursor-pointer border-none
                  disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{ fontFamily: "'Baloo 2', sans-serif" }}
              >
                Necesidad
              </button>
              <button
                type="button"
                onClick={() => validateAnswer('deseo')}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => validateAnswer('deseo')}
                disabled={roundResolved}
                className="py-4 px-3 rounded-2xl text-base font-bold
                  bg-gradient-to-b from-sky-400 to-sky-600 text-white
                  shadow-md hover:scale-105 hover:shadow-lg active:scale-95
                  transition-all duration-150 cursor-pointer border-none
                  disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{ fontFamily: "'Baloo 2', sans-serif" }}
              >
                Deseo
              </button>
            </div>

            {feedback && <FeedbackMessage message={feedback} type={feedbackType} />}

            {roundResolved && (
              <button
                type="button"
                onClick={moveNext}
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

export default MinigameNeedVsDesire
