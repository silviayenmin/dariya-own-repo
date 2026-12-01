import React from 'react'
import { HeroSection } from '@/components/sections/HeroSection'
import { ComparisonSection } from '@/components/sections/ComparisonSection'
import { WhyMarginsVanishSection } from '@/components/sections/WhyMarginsVanishSection'

export interface RenderBlocksProps {
  layout?: any[]
}

/**
 * RenderBlocks Component
 * Dynamically iterates through page layout blocks defined in Payload CMS
 * and maps each blockType to its corresponding React presentation component.
 */
export const RenderBlocks: React.FC<RenderBlocksProps> = ({ layout }) => {
  if (!Array.isArray(layout) || layout.length === 0) {
    return null
  }

  return (
    <div className="w-full flex flex-col">
      {layout.map((block, index) => {
        const { blockType } = block || {}

        switch (blockType) {
          case 'hero':
            return <HeroSection key={block.id || index} {...block} />
          case 'comparison':
            return <ComparisonSection key={block.id || index} {...block} />
          case 'why-margins-vanish':
            return <WhyMarginsVanishSection key={block.id || index} {...block} />
          default:
            return (
              <div
                key={block?.id || index}
                className="py-12 px-6 text-center text-slate-400 bg-slate-50 border-b border-dashed border-slate-200"
              >
                <p className="text-xs font-mono uppercase tracking-wider">
                  Block Component: <span className="font-semibold text-slate-600">{blockType || 'Unknown'}</span>
                </p>
              </div>
            )
        }
      })}
    </div>
  )
}

export default RenderBlocks
