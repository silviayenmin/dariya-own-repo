'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'

export interface AnimatedLeakageChartProps {
  label?: string
}

interface MonthPoint {
  month: string
  x: number // SVG X coordinate (0 - 500)
  y: number // SVG Y coordinate on curve (0 - 130)
  value: string
  isMilestone?: boolean
  milestoneLabel?: string
}

const MONTH_DATA: MonthPoint[] = [
  { month: 'Jan', x: 20, y: 104, value: '₹18,500' },
  { month: 'Feb', x: 62, y: 99, value: '₹28,000' },
  { month: 'Mar', x: 105, y: 94, value: '₹39,500' },
  { month: 'Apr', x: 148, y: 88, value: '₹50,000', isMilestone: true, milestoneLabel: '₹50k' },
  { month: 'May', x: 190, y: 85, value: '₹72,000' },
  { month: 'Jun', x: 232, y: 83, value: '₹98,000' },
  { month: 'Jul', x: 275, y: 80, value: '₹1.35 Lakh' },
  { month: 'Aug', x: 318, y: 76, value: '₹1.90 Lakh' },
  { month: 'Sep', x: 360, y: 71, value: '₹2.65 Lakh' },
  { month: 'Oct', x: 402, y: 62, value: '₹3.70 Lakh' },
  { month: 'Nov', x: 445, y: 49, value: '₹5,00,000', isMilestone: true, milestoneLabel: '₹5lakh' },
  { month: 'Dec', x: 488, y: 36, value: '₹6.20 Lakh' },
]

export const AnimatedLeakageChart: React.FC<AnimatedLeakageChartProps> = ({
  label = 'Recoverable leakage per outlet, per month, for a restaurant doing meaningful volume.',
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  // One-time entrance animation trigger on viewport scroll
  const [hasAnimated, setHasAnimated] = useState(false)

  // Interactive Hover Scrubber State
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [isHovering, setIsHovering] = useState(false)

  // Trigger one-time animation on viewport scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        if (entry.isIntersecting) {
          setHasAnimated(true)
        }
      },
      { threshold: 0.25 }
    )

    const el = containerRef.current
    if (el) observer.observe(el)

    return () => {
      if (el) observer.unobserve(el)
    }
  }, [])

  // Handle smooth mouse movement across the SVG graph
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!svgRef.current) return

    const rect = svgRef.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const percentX = Math.max(0, Math.min(1, mouseX / rect.width))
    const svgX = percentX * 500

    // Find closest month point
    let closestIdx = 0
    let minDiff = Infinity

    MONTH_DATA.forEach((pt, idx) => {
      const diff = Math.abs(pt.x - svgX)
      if (diff < minDiff) {
        minDiff = diff
        closestIdx = idx
      }
    })

    setHoverIndex(closestIdx)
    setIsHovering(true)
  }, [])

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false)
    setHoverIndex(null)
  }, [])

  const activePoint = hoverIndex !== null ? MONTH_DATA[hoverIndex] : null

  return (
    <div
      ref={containerRef}
      className="bg-[#F0FAF7] rounded-[20px] p-5 sm:p-6 border border-[#02B28B]/10 select-none transition-colors duration-300 relative overflow-hidden"
    >
      <p
        className="text-[#4A4A4A] text-[14px] leading-[145%] mb-4 font-normal"
        style={{
          fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
          fontWeight: 400,
        }}
      >
        {label}
      </p>

      {/* SVG Area Chart Container */}
      <div
        className="relative w-full h-[150px] sm:h-[165px] pt-4 cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >

        {/* -------------------------------------------------------------------
           1. STATIC FIGMA MILESTONE BADGE: ₹50k (April)
           Clean, non-flickering, pops up gracefully once during entrance
           ------------------------------------------------------------------- */}
        <div
          className={`absolute left-[29.6%] top-[45%] -translate-x-1/2 -translate-y-full z-10 pointer-events-none transition-all duration-500 ${
            hasAnimated ? 'opacity-100 scale-100' : 'opacity-0 scale-50 translate-y-2'
          } ${isHovering && hoverIndex === 3 ? 'opacity-0' : 'opacity-100'}`}
          style={{
            transitionDelay: hasAnimated ? '600ms' : '0ms',
            transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <div className="bg-white px-2.5 py-1 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#02B28B]" />
            <span className="text-[11px] font-semibold text-[#18181B] tracking-tight">₹50k</span>
          </div>
        </div>

        {/* -------------------------------------------------------------------
           2. STATIC FIGMA MILESTONE BADGE: ₹5lakh (November)
           Clean, non-flickering, pops up gracefully once during entrance
           ------------------------------------------------------------------- */}
        <div
          className={`absolute left-[89%] top-[20%] -translate-x-1/2 -translate-y-full z-10 pointer-events-none transition-all duration-500 ${
            hasAnimated ? 'opacity-100 scale-100' : 'opacity-0 scale-50 translate-y-2'
          } ${isHovering && hoverIndex === 10 ? 'opacity-0' : 'opacity-100'}`}
          style={{
            transitionDelay: hasAnimated ? '1200ms' : '0ms',
            transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <div className="bg-white px-2.5 py-1 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-100 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#02B28B]" />
            <span className="text-[11px] font-semibold text-[#18181B] tracking-tight">₹5lakh</span>
          </div>
        </div>

        {/* -------------------------------------------------------------------
           3. DYNAMIC INTERACTIVE HOVER TOOLTIP (Follows cursor across all months)
           ------------------------------------------------------------------- */}
        {isHovering && activePoint && (
          <div
            className="absolute z-30 pointer-events-none transition-all duration-150 ease-out -translate-x-1/2 -translate-y-full"
            style={{
              left: `${(activePoint.x / 500) * 100}%`,
              top: `${(activePoint.y / 130) * 85}%`,
            }}
          >
            <div className="bg-[#18181B] text-white px-3 py-1.5 rounded-xl shadow-xl flex items-center gap-2 border border-white/10 whitespace-nowrap -mb-2">
              <span className="text-[10px] text-[#02B28B] font-bold uppercase tracking-wider">
                {activePoint.month}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/40" />
              <span className="text-[12px] font-semibold tracking-tight text-white">
                {activePoint.value}
              </span>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
           4. SVG CHART (One-time Left-to-Right Draw + Interactive Tracking Cursor)
           ------------------------------------------------------------------- */}
        <div className="w-full h-[95px] relative overflow-hidden">
          <svg
            ref={svgRef}
            viewBox="0 0 500 130"
            preserveAspectRatio="none"
            className="w-full h-full overflow-visible"
          >
            <defs>
              {/* Soft gradient fill underneath curve */}
              <linearGradient id="areaGradientDynamic" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#02B28B" stopOpacity="0.45" />
                <stop offset="65%" stopColor="#02B28B" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#02B28B" stopOpacity="0.0" />
              </linearGradient>

              {/* Glowing stroke gradient */}
              <linearGradient id="strokeGradientDynamic" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#02B28B" />
                <stop offset="60%" stopColor="#049E7C" />
                <stop offset="100%" stopColor="#02B28B" />
              </linearGradient>
            </defs>

            {/* Area Fill: Unrolls once left-to-right on scroll */}
            <path
              d="M 20 104 C 62 99, 105 94, 148 88 C 190 86, 232 85, 275 82 C 318 78, 360 74, 402 65 C 425 58, 445 49, 488 36 L 488 130 L 20 130 Z"
              fill="url(#areaGradientDynamic)"
              className="transition-all duration-[1600ms] ease-out"
              style={{
                clipPath: hasAnimated ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
                transitionTimingFunction: 'cubic-bezier(0.25, 1, 0.5, 1)',
              }}
            />

            {/* Interactive Vertical Scrubber Line on Hover */}
            {isHovering && activePoint && (
              <line
                x1={activePoint.x}
                y1={activePoint.y}
                x2={activePoint.x}
                y2="130"
                stroke="#02B28B"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.6"
              />
            )}

            {/* Main Animated Line Stroke: Draws once left-to-right */}
            <path
              d="M 20 104 C 62 99, 105 94, 148 88 C 190 86, 232 85, 275 82 C 318 78, 360 74, 402 65 C 425 58, 445 49, 488 36"
              fill="none"
              stroke="url(#strokeGradientDynamic)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="600"
              strokeDashoffset={hasAnimated ? '0' : '600'}
              className="transition-all duration-[1600ms] ease-out"
              style={{
                transitionTimingFunction: 'cubic-bezier(0.25, 1, 0.5, 1)',
              }}
            />

            {/* Static Clean Dots at Milestones (No annoying ping loop) */}
            <circle
              cx="148"
              cy="88"
              r="4.5"
              fill="#02B28B"
              stroke="#FFFFFF"
              strokeWidth="2"
              className={`transition-all duration-300 ${hasAnimated ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
              style={{ transitionDelay: hasAnimated ? '600ms' : '0ms' }}
            />

            <circle
              cx="445"
              cy="49"
              r="4.5"
              fill="#02B28B"
              stroke="#FFFFFF"
              strokeWidth="2"
              className={`transition-all duration-300 ${hasAnimated ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
              style={{ transitionDelay: hasAnimated ? '1200ms' : '0ms' }}
            />

            {/* Active Hover Interactive Tracker Dot */}
            {isHovering && activePoint && (
              <g>
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="7"
                  fill="#02B28B"
                  opacity="0.3"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="4.5"
                  fill="#02B28B"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </g>
            )}
          </svg>
        </div>

        {/* -------------------------------------------------------------------
           5. X-AXIS: 12 MONTH LABELS (Jan - Dec)
           Interactive: Lights up active month on hover
           ------------------------------------------------------------------- */}
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-[#94A3B8] font-medium pt-2 border-t border-[#02B28B]/10">
          {MONTH_DATA.map((pt, idx) => {
            const isActive = hoverIndex === idx
            return (
              <span
                key={pt.month}
                className={`transition-all duration-150 ${
                  isActive
                    ? 'text-[#02B28B] font-bold scale-110'
                    : pt.isMilestone
                    ? 'text-[#02B28B] font-semibold'
                    : 'text-[#94A3B8]'
                }`}
              >
                {pt.month}
              </span>
            )
          })}
        </div>

      </div>
    </div>
  )
}

export default AnimatedLeakageChart
