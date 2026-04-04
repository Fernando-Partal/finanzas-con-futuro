import { useCallback, useEffect, useRef, useState } from 'react'
import CerditoMascot from './CerditoMascot'
import fondoMapaUrl from '../assets/fondomapa.png'

// ── SVG canvas ──────────────────────────────────────────────────────────────
const SVG_W = 900
const SVG_H = 300

// Horizontal serpentine: Casa (L1, bottom-left) → Cerdito (L5, bottom-right)
const PATH_D =
  'M 80 250 C 80 160, 260 80, 260 50 S 450 160, 450 250 S 640 160, 640 50 S 820 160, 820 250'

// Node coordinates in SVG space
const NODE_POSITIONS = [
  { id: 1, svgX: 80,  svgY: 250 },
  { id: 2, svgX: 260, svgY: 50  },
  { id: 3, svgX: 450, svgY: 250 },
  { id: 4, svgX: 640, svgY: 50  },
  { id: 5, svgX: 820, svgY: 250 },
]

// ── Utilities ────────────────────────────────────────────────────────────────

/** Find arc-length along `path` that is closest to (targetX, targetY) */
function getLengthAtPoint(path: SVGPathElement, targetX: number, targetY: number): number {
  const total = path.getTotalLength()
  const samples = 1500
  let best = 0
  let bestDist = Infinity
  for (let i = 0; i <= samples; i++) {
    const len = (i / samples) * total
    const p = path.getPointAtLength(len)
    const d = Math.hypot(p.x - targetX, p.y - targetY)
    if (d < bestDist) { bestDist = d; best = len }
  }
  return best
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
}

function svgPct(svgX: number, svgY: number) {
  return { xPct: (svgX / SVG_W) * 100, yPct: (svgY / SVG_H) * 100 }
}

// ── Types ────────────────────────────────────────────────────────────────────
type LevelStatus = 'locked' | 'available' | 'completed'
type LevelDef = { id: number; title: string; subtitle: string }

type MapScreenProps = {
  levels: LevelDef[]
  progress: Record<number, { status: LevelStatus }>
  onStartLevel: (levelId: number) => void
  /** When set, Cerdito animates from this level's node to the current available one */
  animateFromLevelId?: number | null
}

// ── Component ────────────────────────────────────────────────────────────────
function MapScreen({ levels, progress, onStartLevel, animateFromLevelId }: MapScreenProps) {
  const currentLevelId = levels.find((l) => progress[l.id].status === 'available')?.id ?? null

  const pathRef = useRef<SVGPathElement>(null)
  const rafRef  = useRef<number | null>(null)

  // Cerdito starts at animateFromLevelId (if animating) or currentLevelId
  const initId = animateFromLevelId ?? currentLevelId ?? 1
  const initNode = NODE_POSITIONS.find((n) => n.id === initId) ?? NODE_POSITIONS[0]
  const [cerditoPos, setCerditoPos] = useState(svgPct(initNode.svgX, initNode.svgY))
  const [isRunning, setIsRunning]   = useState(false)

  const animate = useCallback(
    (fromId: number, toId: number) => {
      const path = pathRef.current
      if (!path) return
      const fromNode = NODE_POSITIONS.find((n) => n.id === fromId)
      const toNode   = NODE_POSITIONS.find((n) => n.id === toId)
      if (!fromNode || !toNode) return

      const fromLen = getLengthAtPoint(path, fromNode.svgX, fromNode.svgY)
      const toLen   = getLengthAtPoint(path, toNode.svgX,   toNode.svgY)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)

      const DURATION = 1800 // ms
      const startTime = performance.now()
      setIsRunning(true)

      const step = (now: number) => {
        const t      = Math.min((now - startTime) / DURATION, 1)
        const eased  = easeInOut(t)
        const len    = fromLen + (toLen - fromLen) * eased
        const pt     = path.getPointAtLength(len)
        setCerditoPos({ xPct: (pt.x / SVG_W) * 100, yPct: (pt.y / SVG_H) * 100 })
        if (t < 1) { rafRef.current = requestAnimationFrame(step) }
        else        { setIsRunning(false) }
      }
      rafRef.current = requestAnimationFrame(step)
    },
    [],
  )

  useEffect(() => {
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])

  useEffect(() => {
    if (!currentLevelId) return

    if (animateFromLevelId && animateFromLevelId !== currentLevelId) {
      // Small delay so SVG is painted before we sample getPointAtLength
      const t = setTimeout(() => animate(animateFromLevelId, currentLevelId), 200)
      return () => clearTimeout(t)
    }

    // No animation — just snap to current level
    const node = NODE_POSITIONS.find((n) => n.id === currentLevelId)
    if (node) setCerditoPos(svgPct(node.svgX, node.svgY))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animateFromLevelId, currentLevelId])

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 py-6 relative overflow-hidden"
      style={{
        backgroundImage: `url(${fondoMapaUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* ── Title ── */}
      <h1
        className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 select-none"
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          color: '#fff',
          textShadow:
            '0 2px 8px rgba(0,0,0,0.45), 0 1px 0 rgba(0,0,0,0.25)',
          background: 'rgba(0,0,0,0.18)',
          borderRadius: 16,
          padding: '4px 24px',
          backdropFilter: 'blur(2px)',
        }}
      >
        Finanzas con Futuro
      </h1>

      {/* ── Map container ── */}
      <div className="relative w-full" style={{ maxWidth: 960 }}>
        {/* ── SVG road ── */}
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full relative z-10"
          aria-hidden="true"
        >
          {/* Invisible measurement path — same geometry, no stroke */}
          <path ref={pathRef} d={PATH_D} stroke="none" fill="none" />

          {/* Road: shadow → base earth → surface → center dashes */}
          <path d={PATH_D} stroke="rgba(0,0,0,0.22)" strokeWidth="36" fill="none" strokeLinecap="round" />
          <path d={PATH_D} stroke="#8B6914"           strokeWidth="32" fill="none" strokeLinecap="round" />
          <path d={PATH_D} stroke="#C49A2A"           strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d={PATH_D} stroke="#DDB84A"           strokeWidth="20" fill="none" strokeLinecap="round" />
          <path
            d={PATH_D}
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="22 16"
          />
        </svg>

        {/* ── Level nodes ── */}
        {levels.map((level) => {
          const node = NODE_POSITIONS.find((n) => n.id === level.id)
          if (!node) return null
          const { xPct, yPct } = svgPct(node.svgX, node.svgY)
          const st = progress[level.id].status
          const canPlay = st !== 'locked'

          const bgGradient =
            st === 'completed'
              ? 'radial-gradient(circle at 38% 30%, #b8e878, #3d9e2e 72%)'
              : st === 'available'
                ? 'radial-gradient(circle at 38% 30%, #ffe882, #d4940a 72%)'
                : 'radial-gradient(circle at 38% 30%, #d1d5db, #8a9097 72%)'

          const boxShadow =
            st === 'completed'
              ? '0 6px 0 #236b18, 0 8px 18px rgba(45,140,40,0.55)'
              : st === 'available'
                ? '0 6px 0 #9a6600, 0 8px 22px rgba(200,140,10,0.65)'
                : '0 4px 0 #5a5f66'

          return (
            <div
              key={level.id}
              className="absolute z-20"
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <button
                type="button"
                onClick={() => canPlay && onStartLevel(level.id)}
                disabled={!canPlay}
                aria-label={`Nivel ${level.id}${st === 'completed' ? ' completado' : st === 'locked' ? ' bloqueado' : ''}`}
                className="flex items-center justify-center rounded-full border-none outline-none p-0
                  focus-visible:ring-4 focus-visible:ring-white
                  transition-transform duration-150"
                style={{
                  width: 72,
                  height: 72,
                  background: bgGradient,
                  boxShadow,
                  border: '3px solid rgba(255,255,255,0.72)',
                  cursor: canPlay ? 'pointer' : 'not-allowed',
                  opacity: st === 'locked' ? 0.6 : 1,
                  animation: st === 'available' ? 'nodePulse 1.8s ease-in-out infinite' : 'none',
                  fontFamily: "'Baloo 2', sans-serif",
                }}
                onMouseEnter={(e) => {
                  if (canPlay) (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.12)'
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'
                }}
              >
                {st === 'completed' ? (
                  <span style={{ fontSize: 30 }}>⭐</span>
                ) : st === 'locked' ? (
                  <span style={{ fontSize: 28 }}>🔒</span>
                ) : (
                  <span
                    style={{
                      fontSize: 28,
                      fontWeight: 900,
                      color: '#4a2e00',
                      textShadow: '0 1px 0 rgba(255,255,255,0.5)',
                    }}
                  >
                    {level.id}
                  </span>
                )}
              </button>
            </div>
          )
        })}

        {/* ── Cerdito ── */}
        <div
          className="absolute z-30 pointer-events-none"
          style={{
            left: `${cerditoPos.xPct}%`,
            top:  `${cerditoPos.yPct}%`,
            transform: 'translate(-50%, -130%)',
            // Running: fast wiggle; idle: gentle bounce
            animation: isRunning
              ? 'cerditoRun 160ms ease-in-out infinite'
              : 'cerditoRun 2.4s ease-in-out infinite',
          }}
          aria-hidden="true"
        >
          <CerditoMascot size={60} />
        </div>
      </div>
    </main>
  )
}

export default MapScreen
