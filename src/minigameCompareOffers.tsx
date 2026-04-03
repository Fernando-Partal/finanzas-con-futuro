import { useMemo, useState } from 'react'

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
}

function MinigameCompareOffers({ onBack }: MinigameCompareOffersProps) {
  const [sessionRounds, setSessionRounds] = useState(() => shuffle(ROUNDS))
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [selectedOffer, setSelectedOffer] = useState<number | null>(null)
  const [validated, setValidated] = useState(false)
  const [feedback, setFeedback] = useState('')

  const currentRound = sessionRounds[roundIndex]
  const finished = roundIndex >= sessionRounds.length

  const bestOfferIndex = useMemo(() => {
    if (!currentRound) return 0
    const [first, second] = currentRound.offers
    return unitPrice(first) <= unitPrice(second) ? 0 : 1
  }, [currentRound])

  const successRate = useMemo(() => {
    const total = aciertos + errores
    if (total === 0) return 0
    return Math.round((aciertos / total) * 100)
  }, [aciertos, errores])

  const validate = () => {
    if (!currentRound || selectedOffer === null || validated) return

    setValidated(true)
    if (selectedOffer === bestOfferIndex) {
      setScore((prev) => prev + 4)
      setAciertos((prev) => prev + 1)
      setFeedback('Correcto. Sale mejor por unidad.')
      return
    }

    setErrores((prev) => prev + 1)
    setFeedback(`Incorrecto. La mejor opcion era la oferta ${bestOfferIndex + 1}.`)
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
  }

  return (
    <main className="app app-game">
      <section className="panel panel-game minigame-offers">
        <div className="offers-header">
          <h1>Comparar ofertas</h1>
          <div className="coin-score" aria-live="polite">
            <span>$</span>
            <strong>{score}</strong>
          </div>
        </div>

        {finished ? (
          <article className="game-card offers-summary">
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
            <p className="offers-subtitle">Cual sale mejor por unidad?</p>

            <article className="offers-board">
              <p className="offers-product">
                Producto: <strong>{currentRound.productName}</strong>
              </p>

              <div className="offers-grid">
                {currentRound.offers.map((offer, index) => (
                  <button
                    key={offer.label}
                    type="button"
                    className={`offer-card ${selectedOffer === index ? 'is-selected' : ''} ${
                      validated && index === bestOfferIndex ? 'is-best' : ''
                    }`}
                    onClick={() => setSelectedOffer(index)}
                    disabled={validated}
                  >
                    <span className="offer-label">Oferta {index + 1}</span>
                    <strong>
                      {offer.quantity}
                      {offer.unit}
                    </strong>
                    <span>{formatPrice(offer.priceCents)}</span>
                  </button>
                ))}
              </div>
            </article>

            <div className={`offers-feedback ${validated ? 'show' : ''}`} role="status" aria-live="polite">
              {feedback || 'Selecciona una oferta y pulsa validar.'}
            </div>

            <div className="scoreboard" role="status" aria-live="polite">
              <span>Ronda: {roundIndex + 1} / {sessionRounds.length}</span>
              <span>Aciertos: {aciertos}</span>
              <span>Errores: {errores}</span>
            </div>

            <div className="actions-row">
              <button type="button" className="secondary" onClick={validate} disabled={selectedOffer === null || validated}>
                Validar
              </button>
              <button type="button" className="primary" onClick={nextRound} disabled={!validated}>
                Siguiente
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

export default MinigameCompareOffers
