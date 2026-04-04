type FeedbackMessageProps = {
  message: string
  type: 'correct' | 'incorrect' | 'neutral'
}

function FeedbackMessage({ message, type }: FeedbackMessageProps) {
  if (!message) return null

  const colorClass =
    type === 'correct'
      ? 'bg-forest-400/15 text-forest-700 border-forest-400/30'
      : type === 'incorrect'
        ? 'bg-warm-400/15 text-warm-600 border-warm-400/30'
        : 'bg-white/60 text-forest-700 border-forest-300/20'

  return (
    <div
      className={`px-4 py-2 rounded-xl border text-center font-body text-sm font-medium
        animate-[fadeSlideUp_300ms_ease-out_both] ${colorClass}`}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  )
}

export default FeedbackMessage
