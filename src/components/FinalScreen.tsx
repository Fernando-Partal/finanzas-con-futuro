import CerditoMascot from './CerditoMascot'

type LevelResult = {
  score: number
  aciertos: number
  errores: number
}

type FinalScreenProps = {
  results: Record<number, LevelResult>
  onRestart: () => void
}

const LEVEL_NAMES = [
  'Necesidad vs Deseo',
  'Cuanto cuesta',
  'Ahorro con objetivo',
  'Comparar ofertas',
  'Cambio correcto',
]

function starsForLevel(aciertos: number, errores: number): number {
  const total = aciertos + errores
  if (total === 0) return 0
  const rate = aciertos / total
  if (rate >= 0.9) return 3
  if (rate >= 0.6) return 2
  return 1
}

function FinalScreen({ results, onRestart }: FinalScreenProps) {
  const totalStars = Object.values(results).reduce(
    (sum, r) => sum + starsForLevel(r.aciertos, r.errores),
    0,
  )

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(180deg, #ffe991 0%, #ffd85c 30%, #e6f7c9 70%, #d7f0a9 100%)',
      }}
    >
      <section className="max-w-2xl w-full text-center">
        <div className="mb-4 flex justify-center animate-bounce">
          <CerditoMascot size={140} />
        </div>

        <h1
          className="font-display text-4xl font-extrabold text-forest-900 mb-2"
          style={{ fontFamily: "'Baloo 2', sans-serif" }}
        >
          ¡Felicidades!
        </h1>
        <p className="font-body text-lg text-forest-700 mb-6">
          Has completado todas las pruebas. ¡Ya puedes ir al mercado!
        </p>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-lg mb-6">
          <div className="flex flex-col gap-2">
            {LEVEL_NAMES.map((name, i) => {
              const levelId = i + 1
              const result = results[levelId]
              if (!result) return null
              const stars = starsForLevel(result.aciertos, result.errores)
              return (
                <div key={levelId} className="flex items-center justify-between py-1 px-2">
                  <span className="font-body text-sm font-medium text-forest-700 text-left">
                    {levelId}. {name}
                  </span>
                  <span className="text-lg" aria-label={`${stars} de 3 estrellas`}>
                    {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-forest-300/30">
            <p className="font-display text-2xl font-bold text-gold-500">
              {totalStars} / 15 ★
            </p>
          </div>
        </div>

        {/* Confetti decoration */}
        <div className="relative h-0 overflow-visible pointer-events-none" aria-hidden="true">
          {['🎉', '🎊', '⭐', '🪙', '🏆'].map((emoji, i) => (
            <span
              key={i}
              className="absolute text-2xl animate-bounce"
              style={{
                left: `${15 + i * 17}%`,
                top: `-${60 + i * 10}px`,
                animationDelay: `${i * 200}ms`,
                animationDuration: `${1000 + i * 200}ms`,
              }}
            >
              {emoji}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="px-8 py-3 bg-gradient-to-b from-gold-400 to-gold-500 text-forest-900
            font-display text-lg font-bold rounded-full shadow-lg
            hover:scale-105 hover:shadow-xl active:scale-95
            transition-all duration-150 cursor-pointer border-none"
        >
          Jugar de nuevo
        </button>
      </section>
    </main>
  )
}

export default FinalScreen
