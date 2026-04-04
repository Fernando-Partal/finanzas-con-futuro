import { useMemo, useState } from 'react'
import BackButton from './components/BackButton'
import ProgressDots from './components/ProgressDots'
import FeedbackMessage from './components/FeedbackMessage'
import GameSummary from './components/GameSummary'

type Offer = {
  label: string
  quantity: number
  unit: 'g' | 'ml' | 'u'
  priceCents: number
}

type Round = {
  id: string
  productName: string
  offers: [Offer, Offer]
}

const ROUNDS: Round[] = [
  {
    id: 'zumo',
    productName: 'Zumo de naranja',
    offers: [
      { label: 'Botella A', quantity: 500, unit: 'ml', priceCents: 120 },
      { label: 'Botella B', quantity: 750, unit: 'ml', priceCents: 165 },
    ],
  },
  {
    id: 'galletas',
    productName: 'Galletas',
    offers: [
      { label: 'Paquete A', quantity: 300, unit: 'g', priceCents: 170 },
      { label: 'Paquete B', quantity: 450, unit: 'g', priceCents: 240 },
    ],
  },
  {
    id: 'leche',
    productName: 'Leche',
    offers: [
      { label: 'Pack A', quantity: 1, unit: 'u', priceCents: 95 },
      { label: 'Pack B', quantity: 3, unit: 'u', priceCents: 270 },
    ],
  },
  {
    id: 'arroz',
    productName: 'Arroz',
    offers: [
      { label: 'Bolsa A', quantity: 1000, unit: 'g', priceCents: 210 },
      { label: 'Bolsa B', quantity: 1500, unit: 'g', priceCents: 290 },
    ],
  },
  {
    id: 'yogur',
    productName: 'Yogur',
    offers: [
      { label: 'Pack A', quantity: 4, unit: 'u', priceCents: 220 },
      { label: 'Pack B', quantity: 6, unit: 'u', priceCents: 315 },
    ],
  },
]

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function formatPrice(priceCents: number): string {
  return `${(priceCents / 100).toFixed(2)} EUR`
}

function unitPrice(offer: Offer): number {
  return offer.priceCents / offer.quantity
}

type MinigameCompareOffersProps = {
  onBack: () => void
  onComplete: (score: number, aciertos: number, errores: number) => void
}

function MinigameCompareOffers({ onBack, onComplete }: MinigameCompareOffersProps) {
  const [sessionRounds, setSessionRounds] = useState(() => shuffle(ROUNDS))
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [selectedOffer, setSelectedOffer] = useState<number | null>(null)
  const [validated, setValidated] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | 'neutral'>('neutral')
  const [results, setResults] = useState<('correct' | 'incorrect' | null)[]>(
    () => Array.from({ length: ROUNDS.length }, () => null),
  )

  const currentRound = sessionRounds[roundIndex]
  const finished = roundIndex >= sessionRounds.length

  const bestOfferIndex = useMemo(() => {
    if (!currentRound) return 0
    const [first, second] = currentRound.offers
    return unitPrice(first) <= unitPrice(second) ? 0 : 1
  }, [currentRound])

  const validate = () => {
    if (!currentRound || selectedOffer === null || validated) return

    setValidated(true)
    const newResults = [...results]
    if (selectedOffer === bestOfferIndex) {
      setScore((prev) => prev + 4)
      setAciertos((prev) => prev + 1)
      setFeedback('Correcto. Sale mejor por unidad.')
      setFeedbackType('correct')
      newResults[roundIndex] = 'correct'
    } else {
      setErrores((prev) => prev + 1)
      setFeedback(`Incorrecto. La mejor opcion era la oferta ${bestOfferIndex + 1}.`)
      setFeedbackType('incorrect')
      newResults[roundIndex] = 'incorrect'
    }
    setResults(newResults)
  }

  const nextRound = () => {
    if (!validated) return
    setRoundIndex((prev) => prev + 1)
    setSelectedOffer(null)
    setValidated(false)
    setFeedback('')
  }

  const restart = () => {
    setSessionRounds(shuffle(ROUNDS))
    setRoundIndex(0)
    setScore(0)
    setAciertos(0)
    setErrores(0)
    setSelectedOffer(null)
    setValidated(false)
    setFeedback('')
    setFeedbackType('neutral')
    setResults(Array.from({ length: ROUNDS.length }, () => null))
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center px-4 py-6"
      style={{ background: 'linear-gradient(180deg, #eefad9 0%, #d7f0a9 50%, #c6e890 100%)' }}
    >
      <BackButton onClick={onBack} />

      <div className="w-full max-w-3xl mx-auto mt-10">
        <header className="text-center mb-4">
          <p className="text-xs tracking-widest uppercase font-extrabold text-forest-500 m-0">Nivel 4</p>
          <h1 className="text-2xl font-extrabold text-forest-900 m-0" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
            Comparar ofertas
          </h1>
        </header>

        <ProgressDots total={ROUNDS.length} current={roundIndex} results={results} />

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
            <p className="text-base font-bold text-forest-900 m-0 text-center"
              style={{ fontFamily: "'Baloo 2', sans-serif" }}>
              {currentRound.productName} — ¿Cual sale mejor?
            </p>

            {/* Offer cards */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {currentRound.offers.map((offer, index) => (
                <button
                  key={offer.label}
                  type="button"
                  onClick={() => !validated && setSelectedOffer(index)}
                  disabled={validated}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl
                    bg-white/90 backdrop-blur-sm shadow-md
                    transition-all duration-200 cursor-pointer border-2
                    ${selectedOffer === index ? 'border-gold-500 scale-105 shadow-lg' : 'border-transparent'}
                    ${validated && index === bestOfferIndex ? 'border-forest-400 bg-forest-400/10' : ''}
                    disabled:cursor-not-allowed hover:shadow-lg`}
                >
                  <span className="text-xs font-bold text-forest-500 uppercase tracking-wide">
                    Oferta {index + 1}
                  </span>
                  <strong className="text-lg text-forest-900" style={{ fontFamily: "'Baloo 2', sans-serif" }}>
                    {offer.quantity}{offer.unit}
                  </strong>
                  <span className="text-base font-bold text-sky-600">
                    {formatPrice(offer.priceCents)}
                  </span>
                </button>
              ))}
            </div>

            {feedback && <FeedbackMessage message={feedback} type={feedbackType} />}

            <div className="flex gap-3">
              {!validated ? (
                <button
                  type="button"
                  onClick={validate}
                  disabled={selectedOffer === null}
                  className="px-8 py-3 bg-gradient-to-b from-forest-300 to-forest-500 text-white
                    font-bold text-lg rounded-full shadow-lg
                    hover:scale-105 hover:shadow-xl active:scale-95
                    transition-all duration-150 cursor-pointer border-none
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{ fontFamily: "'Baloo 2', sans-serif" }}
                >
                  Validar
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
          </div>
        )}
      </div>
    </main>
  )
}

export default MinigameCompareOffers
