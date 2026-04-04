import { useState, useEffect } from 'react'
import CerditoMascot from './CerditoMascot'
import { getNarrative } from '../narrativeData'

type NarrativeScreenProps = {
  levelId: number
  variant: 'intro' | 'outro'
  score?: number
  aciertos?: number
  errores?: number
  onContinue: () => void
  onBack: () => void
}

function NarrativeScreen({ levelId, variant, score, aciertos, errores, onContinue, onBack }: NarrativeScreenProps) {
  const narrative = getNarrative(levelId)
  const [visibleLines, setVisibleLines] = useState(0)

  const lines: string[] = []
  if (narrative) {
    if (variant === 'intro') {
      lines.push(...narrative.intro)
    } else {
      lines.push(...narrative.outro.success)
      if (narrative.outro.transition) {
        lines.push(narrative.outro.transition)
      }
    }
  }

  useEffect(() => {
    setVisibleLines(0)
  }, [levelId, variant])

  useEffect(() => {
    if (visibleLines < lines.length) {
      const timer = setTimeout(() => {
        setVisibleLines((prev) => prev + 1)
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [visibleLines, lines.length])

  const allVisible = visibleLines >= lines.length
  const skipToEnd = () => setVisibleLines(lines.length)

  return (
    <main className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(180deg, #bfeefe 0%, #e6f7c9 50%, #d7f0a9 100%)' }}
    >
      <section className="max-w-2xl w-full text-center">
        <div className="mb-4 flex justify-center">
          <div className={`transition-transform duration-500 ${allVisible ? 'scale-100' : 'scale-90'}`}>
            <CerditoMascot size={140} />
          </div>
        </div>

        <div className="min-h-48 flex flex-col items-center justify-center gap-3 mb-6">
          {variant === 'outro' && score !== undefined && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl px-6 py-3 mb-2 shadow-md">
              <p className="font-display text-lg font-bold text-forest-700">
                Puntuacion: {score} pts — Aciertos: {aciertos} / {(aciertos ?? 0) + (errores ?? 0)}
              </p>
            </div>
          )}

          {lines.slice(0, visibleLines).map((line, i) => (
            <div
              key={i}
              className="bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-3 shadow-md max-w-md
                animate-[fadeSlideUp_400ms_ease-out_both]"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <p className="font-body text-base font-medium text-forest-900 leading-relaxed m-0">
                {line}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-3">
          {allVisible ? (
            <button
              type="button"
              onClick={onContinue}
              className="px-8 py-3 bg-gradient-to-b from-gold-400 to-gold-500 text-forest-900
                font-display text-lg font-bold rounded-full shadow-lg
                hover:scale-105 hover:shadow-xl active:scale-95
                transition-all duration-150 cursor-pointer border-none"
            >
              {variant === 'intro' ? '¡Vamos!' : levelId < 5 ? 'Siguiente nivel' : '¡Terminar!'}
            </button>
          ) : (
            <button
              type="button"
              onClick={skipToEnd}
              className="px-6 py-2 bg-white/60 text-forest-700 font-body text-sm font-medium
                rounded-full hover:bg-white/80 transition-colors duration-150
                cursor-pointer border-none"
            >
              Saltar
            </button>
          )}

          {variant === 'intro' && (
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-1 bg-transparent text-forest-500 font-body text-sm
                hover:text-forest-700 transition-colors duration-150
                cursor-pointer border-none underline"
            >
              Volver al mapa
            </button>
          )}
        </div>
      </section>
    </main>
  )
}

export default NarrativeScreen
