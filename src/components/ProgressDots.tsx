type ProgressDotsProps = {
  total: number
  current: number
  results?: ('correct' | 'incorrect' | null)[]
}

function ProgressDots({ total, current, results }: ProgressDotsProps) {
  return (
    <div className="flex items-center justify-center gap-2" role="status" aria-label={`Ronda ${current + 1} de ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const result = results?.[i]
        let bgClass = 'bg-forest-300/30'
        if (result === 'correct') bgClass = 'bg-forest-400'
        else if (result === 'incorrect') bgClass = 'bg-warm-400'
        else if (i === current) bgClass = 'bg-gold-400 scale-125'

        return (
          <span
            key={i}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${bgClass}`}
            aria-hidden="true"
          />
        )
      })}
    </div>
  )
}

export default ProgressDots
