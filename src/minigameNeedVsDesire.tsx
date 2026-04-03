import { useMemo, useState } from 'react'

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
}

function MinigameNeedVsDesire({ onBack }: MinigameNeedVsDesireProps) {
  const [products, setProducts] = useState<Product[]>(() => pickSessionProducts())
  const [roundIndex, setRoundIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [aciertos, setAciertos] = useState(0)
  const [errores, setErrores] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [roundResolved, setRoundResolved] = useState(false)

  const currentProduct = products[roundIndex]
  const isFinished = roundIndex >= products.length

  const successRate = useMemo(() => {
    const total = aciertos + errores
    if (total === 0) return 0
    return Math.round((aciertos / total) * 100)
  }, [aciertos, errores])

  const validateAnswer = (choice: Category) => {
    if (!currentProduct || roundResolved) return

    const isCorrect = choice === currentProduct.category
    if (isCorrect) {
      setScore((prev) => prev + 10)
      setAciertos((prev) => prev + 1)
      setFeedback(`Correcto. ${currentProduct.name} es una ${currentProduct.category}.`)
    } else {
      setErrores((prev) => prev + 1)
      setFeedback(`Incorrecto. ${currentProduct.name} va en ${currentProduct.category}.`)
    }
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
    setRoundResolved(false)
  }

  return (
    <main className="app app-game">
      <section className="panel panel-game minigame-needs">
        <div className="needs-topbar">
          <p className="kicker">Nivel 1</p>
          <h1>Necesidad o deseo</h1>
          <div className="star-score" aria-live="polite">
            <span>Puntos</span>
            <strong>{score}</strong>
          </div>
        </div>

        <p className="needs-subtitle">Arrastra el producto a la categoria correcta.</p>

        {isFinished ? (
          <article className="game-card needs-summary">
            <h2>Sesion finalizada</h2>
            <p>Puntuacion total: {score} puntos</p>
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
            <div className="needs-stage">
              <div
                className="drop-zone drop-zone-need"
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => validateAnswer('necesidad')}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => event.key === 'Enter' && validateAnswer('necesidad')}
                aria-label="Clasificar como necesidad"
              >
                <h2>Necesidad</h2>
                <p>Arrastra aqui</p>
              </div>

              <article
                className={`current-product ${roundResolved ? 'is-resolved' : ''}`}
                draggable={!roundResolved}
                onDragStart={(event) => event.dataTransfer.setData('text/plain', currentProduct.id)}
              >
                <span className="product-emoji">{currentProduct.icon}</span>
                <strong>{currentProduct.name}</strong>
              </article>

              <div
                className="drop-zone drop-zone-want"
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => validateAnswer('deseo')}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => event.key === 'Enter' && validateAnswer('deseo')}
                aria-label="Clasificar como deseo"
              >
                <h2>Deseo</h2>
                <p>Arrastra aqui</p>
              </div>
            </div>

            <div className="quick-actions">
              <button type="button" className="secondary" onClick={() => validateAnswer('necesidad')} disabled={roundResolved}>
                Marcar como necesidad
              </button>
              <button type="button" className="secondary" onClick={() => validateAnswer('deseo')} disabled={roundResolved}>
                Marcar como deseo
              </button>
              <button type="button" className="primary" onClick={moveNext} disabled={!roundResolved}>
                Siguiente
              </button>
            </div>

            <div className="scoreboard" role="status" aria-live="polite">
              <span>Ronda: {roundIndex + 1} / {products.length}</span>
              <span>Aciertos: {aciertos}</span>
              <span>Errores: {errores}</span>
            </div>

            {feedback && <p className="feedback">{feedback}</p>}

            <div className="product-tray" aria-label="Productos de la sesion">
              {products.map((product, index) => (
                <article
                  key={product.id}
                  className={`tray-card ${index === roundIndex ? 'is-active' : ''} ${index < roundIndex ? 'is-done' : ''}`}
                >
                  <span>{product.icon}</span>
                  <strong>{product.name}</strong>
                </article>
              ))}
            </div>

            <div className="actions-row">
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

export default MinigameNeedVsDesire
