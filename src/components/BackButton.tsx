type BackButtonProps = {
  onClick: () => void
  label?: string
}

function BackButton({ onClick, label = 'Volver al mapa' }: BackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed top-4 left-4 z-50 flex items-center gap-1 px-3 py-1.5
        bg-white/70 backdrop-blur-sm text-forest-700 font-body text-sm font-medium
        rounded-full shadow-md hover:bg-white/90 hover:shadow-lg
        transition-all duration-150 cursor-pointer border border-forest-300/30"
      aria-label={label}
    >
      <span className="text-base leading-none">&larr;</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

export default BackButton
