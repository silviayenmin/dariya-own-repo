'use client'

import React, { useState } from 'react'
import { Trash2 } from 'lucide-react'

export interface LeakageRowItem {
  id: string
  title: string
  activeTitle: string
  activeSubtitle: string
  frequency: string
  leakTag: string
  iconType: 'portion' | 'wastage' | 'recipe'
}

interface InteractiveLeakageAccordionProps {
  pillTitle?: string
  pillSubtitle?: string
}

export const InteractiveLeakageAccordion: React.FC<InteractiveLeakageAccordionProps> = ({
  pillTitle = 'Portion + Waste',
  pillSubtitle = 'Recipe costs & aggregator commissions',
}) => {
  // Independent hover and clicked/locked state
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [lockedId, setLockedId] = useState<string | null>(null)

  // 3 distinct rows matching Figma Image 1 exactly
  const [rows, setRows] = useState<LeakageRowItem[]>([
    {
      id: 'portion-creep',
      title: 'Portion creep',
      activeTitle: 'Portion creep',
      activeSubtitle: 'Plate inconsistencies & uncalibrated serving drift',
      frequency: 'Daily',
      leakTag: 'Hidden cost leaks',
      iconType: 'portion',
    },
    {
      id: 'wastage',
      title: 'Wastage',
      activeTitle: 'Wastage',
      activeSubtitle: 'Prep spoilage, unrecorded spills & batch discard',
      frequency: 'Daily',
      leakTag: 'Hidden cost leaks',
      iconType: 'wastage',
    },
    {
      id: 'stale-recipe',
      title: 'Stale Recipe',
      activeTitle: 'Stale Recipe',
      activeSubtitle: 'Outdated ingredient costs vs current supplier bills',
      frequency: 'Weekly',
      leakTag: 'Hidden cost leaks',
      iconType: 'recipe',
    },
  ])

  // Default state for the bottom dark green card (Portion + Waste as in Figma)
  const defaultCard = {
    id: 'default',
    title: pillTitle || 'Portion + Waste',
    subtitle: pillSubtitle || 'Recipe costs & aggregator commissions',
    frequency: 'Daily',
    leakTag: 'Hidden cost leaks',
    iconType: 'utensils' as const,
  }

  // Active item displayed in the dark green card:
  // Updates to whichever row is hovered or clicked, otherwise shows default Portion + Waste
  const activeRowId = hoveredId || lockedId
  const activeRow = rows.find((r) => r.id === activeRowId)

  const displayData = activeRow
    ? {
        id: activeRow.id,
        title: activeRow.activeTitle,
        subtitle: activeRow.activeSubtitle,
        frequency: activeRow.frequency,
        leakTag: activeRow.leakTag,
        iconType: activeRow.iconType as 'portion' | 'wastage' | 'recipe' | 'utensils',
      }
    : defaultCard

  // Handle row deletion
  const handleDeleteRow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setRows((prev) => prev.filter((r) => r.id !== id))
    if (lockedId === id) setLockedId(null)
    if (hoveredId === id) setHoveredId(null)
  }

  // Handle row click (toggle selection)
  const handleRowClick = (id: string) => {
    setLockedId((prev) => (prev === id ? null : id))
  }

  // Precise SVG line icons matching Figma Image 1 exactly
  const renderIcon = (
    type: 'portion' | 'wastage' | 'recipe' | 'utensils',
    isActive: boolean
  ) => {
    const strokeColor = isActive ? '#124B41' : '#2E3A37'

    switch (type) {
      case 'portion':
        // 3-leaf sprout/clover icon from Figma
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 transition-colors duration-200"
          >
            <path d="M12 4c1.5 2 1.5 4 0 6-1.5-2-1.5-4 0-6z" />
            <path d="M6 10c2-1 4 0 5 2-1 2-3 2-5 0z" />
            <path d="M18 10c-2-1-4 0-5 2 1 2 3 2 5 0z" />
            <path d="M12 10v10" />
          </svg>
        )
      case 'wastage':
        // Steaming bowl icon from Figma
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 transition-colors duration-200"
          >
            <path d="M4 11h16a1 1 0 0 1 1 1c0 4.4-3.6 8-8 8s-8-3.6-8-8a1 1 0 0 1 1-1z" />
            <path d="M9 20h6" />
            <path d="M8 5c.5 1 .5 2 0 3" />
            <path d="M12 4c.5 1 .5 2.5 0 4" />
            <path d="M16 5c.5 1 .5 2 0 3" />
          </svg>
        )
      case 'recipe':
        // Recipe container / jar with label from Figma
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 transition-colors duration-200"
          >
            <rect x="5" y="8" width="14" height="13" rx="2" />
            <path d="M9 5h6a1 1 0 0 1 1 1v2H8V6a1 1 0 0 1 1-1z" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="13" y2="17" />
          </svg>
        )
      case 'utensils':
      default:
        // Fork and knife icon from Figma
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 sm:w-4.5 sm:h-4.5"
          >
            <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
            <path d="M15 11v11" />
            <path d="M5 2v20" />
            <path d="M9 2v4a2 2 0 0 1-2 2H5" />
          </svg>
        )
    }
  }

  return (
    <div className="w-full max-w-[410px] sm:max-w-[430px] mx-auto relative select-none">
      {/* =======================================================================
         1. TOP LIGHT MINT CONTAINER
         Background: Flat soft #F2FAF7 (no thick border), rounded-t-[20px] rounded-b-[16px]
         Contains the 3 rows: Portion creep, Wastage, Stale Recipe
         ======================================================================= */}
      <div className="w-[90%] sm:w-[91%] mx-auto bg-[#F2FAF7] rounded-t-[20px] rounded-b-[16px] pt-2.5 px-3.5 sm:px-4 pb-8 sm:pb-9 transition-all duration-300">
        <div className="flex flex-col">
          {rows.map((item, index) => {
            const isHovered = hoveredId === item.id
            const isSelected = lockedId === item.id
            const isActive = isHovered || isSelected

            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleRowClick(item.id)}
                className={`group flex items-center justify-between py-2 px-2.5 rounded-lg transition-all duration-200 cursor-pointer ${
                  index < rows.length - 1 && !isActive
                    ? 'border-b border-[#E2ECE8]'
                    : 'border-b border-transparent'
                } ${
                  isSelected
                    ? 'bg-[#D7EFE6] shadow-[0_1px_3px_rgba(2,178,139,0.12)]'
                    : isHovered
                    ? 'bg-[#E3F4ED]'
                    : 'hover:bg-[#E3F4ED]/60'
                }`}
              >
                {/* Left: Icon + Label */}
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-4 h-4 flex items-center justify-center transition-transform duration-200 ${
                      isActive ? 'scale-105' : 'group-hover:scale-105'
                    }`}
                  >
                    {renderIcon(item.iconType, isActive)}
                  </span>
                  <span
                    className={`text-[14px] transition-colors duration-200 ${
                      isSelected
                        ? 'text-[#124B41] font-semibold'
                        : isHovered
                        ? 'text-[#124B41] font-medium'
                        : 'text-[#2E3A37] font-normal'
                    }`}
                    style={{ fontFamily: "var(--font-poppins), 'Poppins', sans-serif" }}
                  >
                    {item.title}
                  </span>
                </div>

                {/* Right: Trash Can (Hairline Outline matching Figma) */}
                <button
                  type="button"
                  onClick={(e) => handleDeleteRow(item.id, e)}
                  className={`transition-all duration-200 p-0.5 rounded ${
                    isActive
                      ? 'text-[#124B41] hover:text-[#EF4444]'
                      : 'text-[#2E3A37]/80 hover:text-[#EF4444]'
                  }`}
                  aria-label={`Remove ${item.title}`}
                  title="Remove"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* =======================================================================
         2. BOTTOM DARK GREEN CARD (Using user-provided Figma asset)
         Image background: /images/leakage-card-bg.png (453x101)
         Dynamically updates to whichever row is hovered or clicked!
         ======================================================================= */}
      <div
        style={{
          backgroundImage: 'url(/images/leakage-card-bg.png)',
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
        }}
        className="w-full -mt-6 sm:-mt-7 relative z-10 text-white rounded-[22px] px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between shadow-[0_10px_24px_rgba(18,75,65,0.24)] transition-all duration-300 ease-out hover:shadow-[0_14px_30px_rgba(18,75,65,0.32)]"
      >
        {/* Left: Circular Mint Badge + Title & Subtitle */}
        <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 pr-2">
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#BEE5DA] flex items-center justify-center shrink-0 shadow-2xs transition-transform duration-300">
            {renderIcon(displayData.iconType, true)}
          </span>
          <div className="min-w-0">
            <h4
              className="text-[14.5px] sm:text-[15.5px] font-semibold text-white leading-tight truncate m-0 tracking-tight transition-all duration-200"
              style={{ fontFamily: "var(--font-poppins), 'Poppins', sans-serif" }}
            >
              {displayData.title}
            </h4>
            <p
              className="text-[11px] sm:text-[11.5px] text-[#A7F3D0] leading-[135%] mt-0.5 m-0 font-normal max-w-[175px] sm:max-w-[195px] transition-all duration-200"
              style={{ fontFamily: "'Roboto', var(--font-roboto), sans-serif" }}
            >
              {displayData.subtitle.includes('& aggregator') ? (
                <>
                  {displayData.subtitle.split('& aggregator')[0]}& aggregator
                  <br />
                  {displayData.subtitle.split('& aggregator')[1]?.trim()}
                </>
              ) : (
                displayData.subtitle
              )}
            </p>
          </div>
        </div>

        {/* Right: Frequency Pill Badge + Subtext */}
        <div className="flex flex-col items-end gap-0.5 shrink-0 pl-2">
          <span className="bg-[#D7F0E8] text-[#124B41] text-[10px] sm:text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs tracking-tight transition-all duration-200">
            {displayData.frequency}
          </span>
          <span className="text-[9.5px] sm:text-[10px] text-white/80 whitespace-nowrap font-normal">
            {displayData.leakTag}
          </span>
        </div>
      </div>
    </div>
  )
}

export default InteractiveLeakageAccordion