import { useMemo, useState } from 'react'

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
}

function Minigame1({ onBack }: Minigame1Props) {
  const [round, setRound] = useState<Round>(() => pickRound())
  const [selection, setSelection] = useState<Record<number, number>>(() =>
    Object.fromEntries(CHANGE_DENOMINATIONS.map((value) => [value, 0])),
  )
  const [feedback, setFeedback] = useState<string>('')
  const [score, setScore] = useState({ aciertos: 0, errores: 0 })

  const expectedChange = round.paymentCents - round.priceCents

  const selectedTotal = useMemo(
    () => CHANGE_DENOMINATIONS.reduce((sum, value) => sum + value * (selection[value] ?? 0), 0),
    [selection],
  )

  const startNewRound = () => {
    setRound(pickRound())
    setSelection(Object.fromEntries(CHANGE_DENOMINATIONS.map((value) => [value, 0])))
    setFeedback('')
  }

  const submitCashierAnswer = () => {
    const diff = selectedTotal - expectedChange

    if (diff === 0) {
      setScore((prev) => ({ ...prev, aciertos: prev.aciertos + 1 }))
      setFeedback('Correcto. Has devuelto el cambio exacto y ganas 1 punto.')
      return
    }

    if (diff < 0) {
      setScore((prev) => ({ ...prev, errores: prev.errores + 1 }))
      setFeedback(`Incorrecto. Te falta devolver ${formatEuro(Math.abs(diff))}.`)
      return
    }

    setScore((prev) => ({ ...prev, errores: prev.errores + 1 }))
    setFeedback(`Incorrecto. Te sobra ${formatEuro(diff)}.`)
  }

  const addDenomination = (denomination: number) => {
    setSelection((prev) => ({ ...prev, [denomination]: (prev[denomination] ?? 0) + 1 }))
  }

  const removeDenomination = (denomination: number) => {
    setSelection((prev) => ({ ...prev, [denomination]: Math.max(0, (prev[denomination] ?? 0) - 1) }))
  }

  return (
    <main className="app app-game">
      <section className="panel panel-game minigame1">
        <p className="kicker">Minijuego 1</p>
        <h1>Cambio correcto - Vista cajero</h1>

        <div className="scoreboard" role="status" aria-live="polite">
          <span>Aciertos: {score.aciertos}</span>
          <span>Errores: {score.errores}</span>
        </div>

        <article className="game-card">
          <h2>Compra</h2>
          <p>Producto: {round.productName}</p>
          <p>Precio: {formatEuro(round.priceCents)}</p>
          <p>Paga con: {formatEuro(round.paymentCents)}</p>
        </article>

        <article className="game-card">
          <h2>Tu turno como cajero</h2>
          <p>Selecciona monedas y billetes para devolver el cambio correcto.</p>

          <div className="denomination-grid">
            {CHANGE_DENOMINATIONS.map((denomination) => (
              <div key={denomination} className="denomination-row">
                <div className="coin-wrap">
                  <img
                    className="coin-image"
                    src={coinImageFor(denomination)}
                    alt={`Moneda ${formatEuro(denomination)}`}
                  />
                  <span className="coin-value">{formatEuro(denomination)}</span>
                </div>
                <div className="denomination-controls">
                  <button type="button" onClick={() => removeDenomination(denomination)}>
                    -
                  </button>
                  <strong>{selection[denomination] ?? 0}</strong>
                  <button type="button" onClick={() => addDenomination(denomination)}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p>Total seleccionado: {formatEuro(selectedTotal)}</p>

          <div className="actions-row">
            <button type="button" className="primary" onClick={submitCashierAnswer}>
              Entregar cambio
            </button>
            <button type="button" className="secondary" onClick={startNewRound}>
              Nueva compra
            </button>
          </div>

          {feedback && <p className="feedback">{feedback}</p>}
        </article>

        <div className="actions-row">
          <button type="button" className="secondary" onClick={onBack}>
            Volver al menu
          </button>
        </div>
      </section>
    </main>
  )
}

export default Minigame1
