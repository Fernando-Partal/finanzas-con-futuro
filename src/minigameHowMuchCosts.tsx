import { useMemo, useState } from 'react'

type PriceRange = 'lt1' | '1to5' | '5to20' | 'gt20'

type Product = {
  id: string
  name: string
  priceCents: number
}

const RANGE_LABELS: Record<PriceRange, string> = {
  lt1: '<1 EUR',
  '1to5': '1 EUR-5 EUR',
  '5to20': '5 EUR-20 EUR',
  gt20: '>20 EUR',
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
}

function MinigameHowMuchCosts({ onBack }: MinigameHowMuchCostsProps) {
  const [sessionProducts, setSessionProducts] = useState<Product[]>(() => pickSessionProducts())
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [selectedRange, setSelectedRange] = useState<PriceRange | null>(null)

  const currentProduct = sessionProducts[roundIndex]
  const isFinished = roundIndex >= sessionProducts.length

  const successRate = useMemo(() => {
    const total = aciertos + errores
    if (total === 0) return 0
    return Math.round((aciertos / total) * 100)
  }, [aciertos, errores])

  const answer = (range: PriceRange) => {
    if (!currentProduct || selectedRange) return

    const correctRange = getRange(currentProduct.priceCents)
    const isCorrect = range === correctRange
    setSelectedRange(range)

    if (isCorrect) {
      setScore((prev) => prev + 5)
      setAciertos((prev) => prev + 1)
      setFeedback(`Correcto. ${currentProduct.name} suele estar en ${RANGE_LABELS[correctRange]}.`)
      return
    }

    setErrores((prev) => prev + 1)
    setFeedback(`Incorrecto. ${currentProduct.name} corresponde a ${RANGE_LABELS[correctRange]}.`)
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
    setSelectedRange(null)
  }

  return (
    <main className="app app-game">
      <section className="panel panel-game minigame-prices">
        <div className="price-header">
          <h1>Cuanto cuesta?</h1>
          <div className="coin-score" aria-live="polite">
            <span>$</span>
            <strong>{score}</strong>
          </div>
        </div>

        {isFinished ? (
          <article className="game-card price-summary">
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
            <p className="price-subtitle">Selecciona el rango de precio correcto para el producto.</p>

            <div className="price-board">
              <article className="price-product">
                <span className="price-product-label">Producto</span>
                <strong>{currentProduct.name}</strong>
              </article>

              <div className={`price-feedback ${selectedRange ? 'show' : ''}`} role="status" aria-live="polite">
                {feedback || 'Esperando tu respuesta'}
              </div>
            </div>

            <div className="price-options">
              {(Object.keys(RANGE_LABELS) as PriceRange[]).map((range) => (
                <button
                  key={range}
                  type="button"
                  className={`range-btn range-${range} ${selectedRange === range ? 'is-selected' : ''}`}
                  onClick={() => answer(range)}
                  disabled={Boolean(selectedRange)}
                >
                  {RANGE_LABELS[range]}
                </button>
              ))}
            </div>

            <div className="scoreboard" role="status" aria-live="polite">
              <span>Ronda: {roundIndex + 1} / {sessionProducts.length}</span>
              <span>Aciertos: {aciertos}</span>
              <span>Errores: {errores}</span>
            </div>

            <div className="actions-row">
              <button type="button" className="primary" onClick={nextRound} disabled={!selectedRange}>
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

export default MinigameHowMuchCosts
