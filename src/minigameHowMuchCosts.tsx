import { useMemo, useState } from 'react'
import BackButton from './components/BackButton'
import ProgressDots from './components/ProgressDots'
import FeedbackMessage from './components/FeedbackMessage'
import GameSummary from './components/GameSummary'

type PriceRange = 'lt1' | '1to5' | '5to20' | 'gt20'

type Product = {
  id: string
  name: string
  priceCents: number
}

const RANGE_LABELS: Record<PriceRange, string> = {
  lt1: '< 1 EUR',
  '1to5': '1 - 5 EUR',
  '5to20': '5 - 20 EUR',
  gt20: '> 20 EUR',
}

const RANGE_COLORS: Record<PriceRange, string> = {
  lt1: 'from-forest-300 to-forest-500',
  '1to5': 'from-sky-400 to-sky-600',
  '5to20': 'from-gold-400 to-gold-500',
  gt20: 'from-warm-400 to-warm-600',
}

const PRODUCTS: Product[] = [
  { id: 'pan', name: 'Pan', priceCents: 120 },
  { id: 'leche', name: 'Leche', priceCents: 165 },
  { id: 'manzanas', name: 'Manzanas', priceCents: 430 },
  { id: 'cuaderno', name: 'Cuaderno', priceCents: 325 },
  { id: 'lapices', name: 'Lapices', priceCents: 95 },
  { id: 'zapatillas', name: 'Zapatillas', priceCents: 2890 },
  { id: 'mochila', name: 'Mochila', priceCents: 2400 },
  { id: 'balon', name: 'Balon', priceCents: 1850 },
  { id: 'bicicleta', name: 'Bicicleta', priceCents: 12900 },
  { id: 'tablet', name: 'Tablet', priceCents: 15900 },
]

const ROUND_COUNT = 6

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
  }
  return copy
}

function getRange(priceCents: number): PriceRange {
  if (priceCents < 100) return 'lt1'
  if (priceCents <= 500) return '1to5'
  if (priceCents <= 2000) return '5to20'
  return 'gt20'
}

function pickSessionProducts(): Product[] {
  return shuffle(PRODUCTS).slice(0, ROUND_COUNT)
}

type MinigameHowMuchCostsProps = {
  onBack: () => void
  onComplete: (score: number, aciertos: number, errores: number) => void
}

function MinigameHowMuchCosts({ onBack, onComplete }: MinigameHowMuchCostsProps) {
  const [sessionProducts, setSessionProducts] = useState<Product[]>(() => pickSessionProducts())
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | 'neutral'>('neutral')
  const [selectedRange, setSelectedRange] = useState<PriceRange | null>(null)
  const [results, setResults] = useState<('correct' | 'incorrect' | null)[]>(
    () => Array.from({ length: ROUND_COUNT }, () => null),
  )

  const currentProduct = sessionProducts[roundIndex]
  const isFinished = roundIndex >= sessionProducts.length

  const successRate = useMemo(() => {
    const total = aciertos + errores
    if (total === 0) return 0
    return Math.round((aciertos / total) * 100)
  }, [aciertos, errores])
  void successRate

  const answer = (range: PriceRange) => {
    if (!currentProduct || selectedRange) return

    const correctRange = getRange(currentProduct.priceCents)
    const isCorrect = range === correctRange
    setSelectedRange(range)
    const newResults = [...results]

    if (isCorrect) {
      setScore((prev) => prev + 5)
      setAciertos((prev) => prev + 1)
      setFeedback(`Correcto. ${currentProduct.name} suele estar en ${RANGE_LABELS[correctRange]}.`)
      setFeedbackType('correct')
      newResults[roundIndex] = 'correct'
    } else {
      setErrores((prev) => prev + 1)
      setFeedback(`Incorrecto. ${currentProduct.name} corresponde a ${RANGE_LABELS[correctRange]}.`)
      setFeedbackType('incorrect')
      newResults[roundIndex] = 'incorrect'
    }
    setResults(newResults)
  }

  const nextRound = () => {
    if (!selectedRange) return
    setRoundIndex((prev) => prev + 1)
    setSelectedRange(null)
    setFeedback('')
  }

  const restart = () => {
    setSessionProducts(pickSessionProducts())
    setRoundIndex(0)
    setScore(0)
    setAciertos(0)
    setErrores(0)
    setFeedback('')
    setFeedbackType('neutral')
    setSelectedRange(null)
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
          <p className="text-xs tracking-widest uppercase font-extrabold text-forest-500 m-0">Nivel 2</p>
          <h1 className="text-2xl font-extrabold text-forest-900 m-0" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
            ¿Cuanto cuesta?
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
            {/* Product display */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg text-center w-full">
              <p className="text-sm text-forest-600 m-0 mb-1">¿En que rango de precio esta?</p>
              <strong className="text-2xl text-forest-900" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
                {currentProduct.name}
              </strong>
            </div>

            {/* Range buttons */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {(Object.keys(RANGE_LABELS) as PriceRange[]).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => answer(range)}
                  disabled={Boolean(selectedRange)}
                  className={`py-4 px-3 rounded-2xl text-base font-bold text-white
                    bg-gradient-to-b ${RANGE_COLORS[range]}
                    shadow-md hover:scale-105 hover:shadow-lg active:scale-95
                    transition-all duration-150 cursor-pointer border-none
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                    ${selectedRange === range ? 'ring-4 ring-white scale-105' : ''}`}
                  style={{ fontFamily: "'Baloo 2', sans-serif" }}
                >
                  {RANGE_LABELS[range]}
                </button>
              ))}
            </div>

            {feedback && <FeedbackMessage message={feedback} type={feedbackType} />}

            {selectedRange && (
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

export default MinigameHowMuchCosts
