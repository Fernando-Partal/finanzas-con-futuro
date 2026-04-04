import { useMemo, useState } from 'react'
import BackButton from './components/BackButton'
import ProgressDots from './components/ProgressDots'
import FeedbackMessage from './components/FeedbackMessage'
import GameSummary from './components/GameSummary'

type Product =
  | { name: string; type: 'unit'; priceCents: number }
  | { name: string; type: 'perKg'; pricePerKgCents: number }

type Round = {
  productName: string
  priceCents: number
  paymentCents: number
}

const PRODUCTS: Product[] = [
  { name: 'Pan integral', type: 'unit', priceCents: 195 },
  { name: 'Leche', type: 'unit', priceCents: 139 },
  { name: 'Queso', type: 'unit', priceCents: 425 },
  { name: 'Arroz', type: 'unit', priceCents: 210 },
  { name: 'Manzanas', type: 'perKg', pricePerKgCents: 289 },
  { name: 'Tomates', type: 'perKg', pricePerKgCents: 319 },
]

const PAYMENT_BILLS = [500, 1000, 2000, 5000]
const CHANGE_DENOMINATIONS = [200, 100, 50, 20, 10, 5, 2, 1]
const ROUND_COUNT = 5

function formatEuro(cents: number): string {
  return `${(cents / 100).toFixed(2)} EUR`
}

function coinImageFor(denomination: number): string {
  return `/coins/${denomination}.svg`
}

function pickRound(): Round {
  const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)]

  if (product.type === 'perKg') {
    const weightTenths = Math.floor(Math.random() * 16) + 5
    const weight = weightTenths / 10
    const priceCents = Math.round(product.pricePerKgCents * weight)
    const paymentCents = PAYMENT_BILLS.find((bill) => bill > priceCents) ?? 5000
    return {
      productName: `${product.name} (${weight.toFixed(1)} kg)`,
      priceCents,
      paymentCents,
    }
  }

  const paymentCents = PAYMENT_BILLS.find((bill) => bill > product.priceCents) ?? 5000
  return {
    productName: product.name,
    priceCents: product.priceCents,
    paymentCents,
  }
}

type Minigame1Props = {
  onBack: () => void
  onComplete: (score: number, aciertos: number, errores: number) => void
}

function Minigame1({ onBack, onComplete }: Minigame1Props) {
  const [round, setRound] = useState<Round>(() => pickRound())
  const [selection, setSelection] = useState<Record<number, number>>(() =>
    Object.fromEntries(CHANGE_DENOMINATIONS.map((value) => [value, 0])),
  )
  const [feedback, setFeedback] = useState<string>('')
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | 'neutral'>('neutral')
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [roundIndex, setRoundIndex] = useState(0)
  const [roundResolved, setRoundResolved] = useState(false)
  const [results, setResults] = useState<('correct' | 'incorrect' | null)[]>(
    () => Array.from({ length: ROUND_COUNT }, () => null),
  )

  const isFinished = roundIndex >= ROUND_COUNT
  const score = aciertos

  const expectedChange = round.paymentCents - round.priceCents

  const selectedTotal = useMemo(
    () => CHANGE_DENOMINATIONS.reduce((sum, value) => sum + value * (selection[value] ?? 0), 0),
    [selection],
  )

  const submitCashierAnswer = () => {
    if (roundResolved) return
    const diff = selectedTotal - expectedChange
    const newResults = [...results]

    setRoundResolved(true)
    if (diff === 0) {
      setAciertos((prev) => prev + 1)
      setFeedback('Correcto. Has devuelto el cambio exacto.')
      setFeedbackType('correct')
      newResults[roundIndex] = 'correct'
    } else if (diff < 0) {
      setErrores((prev) => prev + 1)
      setFeedback(`Incorrecto. Te falta devolver ${formatEuro(Math.abs(diff))}.`)
      setFeedbackType('incorrect')
      newResults[roundIndex] = 'incorrect'
    } else {
      setErrores((prev) => prev + 1)
      setFeedback(`Incorrecto. Te sobra ${formatEuro(diff)}.`)
      setFeedbackType('incorrect')
      newResults[roundIndex] = 'incorrect'
    }
    setResults(newResults)
  }

  const nextRound = () => {
    if (!roundResolved) return
    setRoundIndex((prev) => prev + 1)
    setRound(pickRound())
    setSelection(Object.fromEntries(CHANGE_DENOMINATIONS.map((value) => [value, 0])))
    setFeedback('')
    setRoundResolved(false)
  }

  const restart = () => {
    setRound(pickRound())
    setSelection(Object.fromEntries(CHANGE_DENOMINATIONS.map((value) => [value, 0])))
    setFeedback('')
    setFeedbackType('neutral')
    setAciertos(0)
    setErrores(0)
    setRoundIndex(0)
    setRoundResolved(false)
    setResults(Array.from({ length: ROUND_COUNT }, () => null))
  }

  const addDenomination = (denomination: number) => {
    if (roundResolved) return
    setSelection((prev) => ({ ...prev, [denomination]: (prev[denomination] ?? 0) + 1 }))
  }

  const removeDenomination = (denomination: number) => {
    if (roundResolved) return
    setSelection((prev) => ({ ...prev, [denomination]: Math.max(0, (prev[denomination] ?? 0) - 1) }))
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center px-4 py-6"
      style={{ background: 'linear-gradient(180deg, #eefad9 0%, #d7f0a9 50%, #c6e890 100%)' }}
    >
      <BackButton onClick={onBack} />

      <div className="w-full max-w-3xl mx-auto mt-10">
        <header className="text-center mb-4">
          <p className="text-xs tracking-widest uppercase font-extrabold text-forest-500 m-0">Nivel 5</p>
          <h1 className="text-2xl font-extrabold text-forest-900 m-0" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
            Cambio correcto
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
          <div className="flex flex-col items-center gap-4 mt-5">
            {/* Purchase info */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg w-full">
              <p className="text-sm text-forest-600 m-0">
                Producto: <strong className="text-forest-900">{round.productName}</strong>
              </p>
              <p className="text-sm text-forest-600 m-0 mt-1">
                Precio: <strong className="text-forest-900">{formatEuro(round.priceCents)}</strong>
                {' — '}
                Paga con: <strong className="text-forest-900">{formatEuro(round.paymentCents)}</strong>
              </p>
              <p className="text-base font-bold text-sky-600 m-0 mt-2"
                style={{ fontFamily: "'Baloo 2', sans-serif" }}>
                Cambio a devolver: {formatEuro(expectedChange)}
              </p>
            </div>

            {/* Denomination grid */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg w-full">
              <p className="text-sm font-bold text-forest-700 m-0 mb-3">Selecciona las monedas:</p>
              <div className="grid grid-cols-2 gap-2">
                {CHANGE_DENOMINATIONS.map((denomination) => (
                  <div key={denomination} className="flex items-center justify-between bg-leaf-100 rounded-xl px-3 py-2">
                    <div className="flex items-center gap-2">
                      <img
                        className="w-8 h-8"
                        src={coinImageFor(denomination)}
                        alt={`${formatEuro(denomination)}`}
                      />
                      <span className="text-xs font-medium text-forest-700">{formatEuro(denomination)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => removeDenomination(denomination)}
                        disabled={roundResolved}
                        className="w-8 h-8 rounded-full bg-white text-forest-700 font-bold text-lg
                          shadow-sm hover:bg-gray-100 active:scale-90
                          transition-all duration-100 cursor-pointer border border-forest-300/30
                          disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        -
                      </button>
                      <strong className="w-6 text-center text-sm text-forest-900">
                        {selection[denomination] ?? 0}
                      </strong>
                      <button
                        type="button"
                        onClick={() => addDenomination(denomination)}
                        disabled={roundResolved}
                        className="w-8 h-8 rounded-full bg-white text-forest-700 font-bold text-lg
                          shadow-sm hover:bg-gray-100 active:scale-90
                          transition-all duration-100 cursor-pointer border border-forest-300/30
                          disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-base font-bold text-center text-forest-900 mt-3 mb-0"
                style={{ fontFamily: "'Baloo 2', sans-serif" }}>
                Tu cambio: {formatEuro(selectedTotal)}
              </p>
            </div>

            {feedback && <FeedbackMessage message={feedback} type={feedbackType} />}

            {!roundResolved ? (
              <button
                type="button"
                onClick={submitCashierAnswer}
                className="px-8 py-3 bg-gradient-to-b from-forest-300 to-forest-500 text-white
                  font-bold text-lg rounded-full shadow-lg
                  hover:scale-105 hover:shadow-xl active:scale-95
                  transition-all duration-150 cursor-pointer border-none"
                style={{ fontFamily: "'Baloo 2', sans-serif" }}
              >
                Entregar cambio
              </button>
            ) : (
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

export default Minigame1
