import type { ContentBlock } from '@/types'
import { LockedBlock } from './LockedBlock'

interface Props {
  blocks: ContentBlock[]
  isAdmin?: boolean
}

export function BlockRenderer({ blocks, isAdmin = false }: Props) {
  const sorted = [...blocks].sort((a, b) => a.order - b.order)

  return (
    <div className="prose-terminal">
      {sorted.map((block) => {
        if (block.isLocked) {
          return <LockedBlock key={block.id} block={block} isAdmin={isAdmin} />
        }

        return (
          <div
            key={block.id}
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        )
      })}
    </div>
  )
}
