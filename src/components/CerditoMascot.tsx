type CerditoMascotProps = {
  size?: number
  className?: string
}

function CerditoMascot({ size = 120, className = '' }: CerditoMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      aria-label="Cerdito, tu guia"
      role="img"
    >
      {/* Body */}
      <ellipse cx="60" cy="68" rx="38" ry="34" fill="#FFB6C1" />

      {/* Belly */}
      <ellipse cx="60" cy="74" rx="24" ry="20" fill="#FFDDE1" />

      {/* Head */}
      <circle cx="60" cy="38" r="26" fill="#FFB6C1" />

      {/* Ears */}
      <ellipse cx="38" cy="18" rx="10" ry="12" fill="#FF9EAF" transform="rotate(-15 38 18)" />
      <ellipse cx="38" cy="18" rx="6" ry="8" fill="#FFB6C1" transform="rotate(-15 38 18)" />
      <ellipse cx="82" cy="18" rx="10" ry="12" fill="#FF9EAF" transform="rotate(15 82 18)" />
      <ellipse cx="82" cy="18" rx="6" ry="8" fill="#FFB6C1" transform="rotate(15 82 18)" />

      {/* Eyes */}
      <circle cx="48" cy="34" r="5" fill="white" />
      <circle cx="48" cy="34" r="3" fill="#2D1B14" />
      <circle cx="47" cy="33" r="1" fill="white" />
      <circle cx="72" cy="34" r="5" fill="white" />
      <circle cx="72" cy="34" r="3" fill="#2D1B14" />
      <circle cx="71" cy="33" r="1" fill="white" />

      {/* Snout */}
      <ellipse cx="60" cy="44" rx="12" ry="8" fill="#FF9EAF" />
      <circle cx="55" cy="44" r="2.5" fill="#E8879A" />
      <circle cx="65" cy="44" r="2.5" fill="#E8879A" />

      {/* Smile */}
      <path d="M52 50 Q60 56 68 50" fill="none" stroke="#E8879A" strokeWidth="2" strokeLinecap="round" />

      {/* Coin slot on top */}
      <rect x="52" y="6" width="16" height="4" rx="2" fill="#E8879A" />

      {/* Feet */}
      <ellipse cx="44" cy="100" rx="10" ry="6" fill="#FF9EAF" />
      <ellipse cx="76" cy="100" rx="10" ry="6" fill="#FF9EAF" />

      {/* Cheeks */}
      <circle cx="38" cy="42" r="5" fill="#FF9EAF" opacity="0.5" />
      <circle cx="82" cy="42" r="5" fill="#FF9EAF" opacity="0.5" />
    </svg>
  )
}

export default CerditoMascot
