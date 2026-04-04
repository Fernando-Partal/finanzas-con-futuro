type GameSummaryProps = {
  score: number
  aciertos: number
  errores: number
  onComplete: () => void
  onRestart: () => void
}

function starsCount(aciertos: number, errores: number): number {
  const total = aciertos + errores
  if (total === 0) return 0
  const rate = aciertos / total
  if (rate >= 0.9) return 3
  if (rate >= 0.6) return 2
  return 1
}

function GameSummary({ score, aciertos, errores, onComplete, onRestart }: GameSummaryProps) {
  const stars = starsCount(aciertos, errores)
  const total = aciertos + errores
  const successRate = total > 0 ? Math.round((aciertos / total) * 100) : 0

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="text-4xl mb-1" aria-label={`${stars} de 3 estrellas`}>
        {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
      </div>

      <div className="text-center">
        <p className="font-display text-3xl font-bold text-forest-900 m-0"
          style={{ fontFamily: "'Baloo 2', sans-serif" }}>
          {score} puntos
        </p>
        <p className="font-body text-base text-forest-700 m-0 mt-1">
          {aciertos} aciertos de {total} — {successRate}%
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-2">
        <button
          type="button"
          onClick={onComplete}
          className="px-8 py-3 bg-gradient-to-b from-gold-400 to-gold-500 text-forest-900
            font-display text-lg font-bold rounded-full shadow-lg
            hover:scale-105 hover:shadow-xl active:scale-95
            transition-all duration-150 cursor-pointer border-none"
        >
          Continuar
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="px-6 py-2 bg-white/70 text-forest-700 font-body text-sm font-medium
            rounded-full shadow-md hover:bg-white/90 hover:shadow-lg
            transition-all duration-150 cursor-pointer border border-forest-300/30"
        >
          Jugar de nuevo
        </button>
      </div>
    </div>
  )
}

export default GameSummary
