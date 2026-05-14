import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold, Italic, Code, List, ListOrdered, Image as ImageIcon,
  Link as LinkIcon, Heading1, Heading2, Heading3,
  Quote, Lock, Minus,
} from 'lucide-react'
import { useEditorStore } from '@/stores/editorStore'
import type { ContentBlock } from '@/types'
import { generateId } from '@/lib/utils'
import { LockedBlock } from '../article/LockedBlock'
import { cn } from '@/lib/utils'

interface ToolbarButtonProps {
  onClick: () => void
  active?: boolean
  title: string
  children: React.ReactNode
}

function ToolbarButton({ onClick, active, title, children }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        'p-1.5 transition-colors',
        active
          ? 'text-terminal-green bg-terminal-green/10'
          : 'text-terminal-dim hover:text-terminal-text'
      )}
    >
      {children}
    </button>
  )
}

interface Props {
  blockId: string
  block: ContentBlock
}

export function BlockEditor({ blockId, block }: Props) {
  const { updateBlock, toggleBlockLock } = useEditorStore()

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: 'Write something...' }),
    ],
    content: block.content,
    editorProps: {
      attributes: { class: 'tiptap-editor focus:outline-none min-h-32 text-sm' },
    },
    onUpdate: ({ editor }) => {
      updateBlock(blockId, { content: editor.getHTML() })
    },
  })

  if (!editor) return null

  return (
    <div className={cn('border transition-colors', block.isLocked ? 'border-terminal-amber/40' : 'border-terminal-border')}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1 border-b border-terminal-border bg-terminal-bg">
        <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold">
          <Bold size={13} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic">
          <Italic size={13} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Code">
          <Code size={13} />
        </ToolbarButton>
        <div className="w-px h-4 bg-terminal-border mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="H1">
          <Heading1 size={13} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="H2">
          <Heading2 size={13} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="H3">
          <Heading3 size={13} />
        </ToolbarButton>
        <div className="w-px h-4 bg-terminal-border mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">
          <List size={13} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">
          <ListOrdered size={13} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Quote">
          <Quote size={13} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Divider">
          <Minus size={13} />
        </ToolbarButton>
        <div className="w-px h-4 bg-terminal-border mx-1" />
        {/* Lock toggle */}
        <button
          onClick={() => toggleBlockLock(blockId)}
          title={block.isLocked ? 'Unlock this block' : 'Lock this block (private)'}
          className={cn(
            'flex items-center gap-1 px-2 py-1 font-mono text-xs transition-colors',
            block.isLocked
              ? 'text-terminal-amber bg-terminal-amber/10 border border-terminal-amber/40'
              : 'text-terminal-dim hover:text-terminal-amber'
          )}
        >
          <Lock size={11} />
          {block.isLocked ? 'locked' : 'lock'}
        </button>
      </div>

      {/* Lock label input */}
      {block.isLocked && (
        <div className="px-3 py-2 bg-terminal-amber/5 border-b border-terminal-amber/20">
          <input
            type="text"
            placeholder="Lock label (e.g. Research Formula — Members Only)"
            value={block.lockLabel ?? ''}
            onChange={(e) => updateBlock(blockId, { lockLabel: e.target.value })}
            className="input-cmd text-xs py-1 border-terminal-amber/30 focus:border-terminal-amber"
          />
        </div>
      )}

      {/* Editor area */}
      <div className="p-3">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}

// Block management panel
export function ArticleBlocksEditor() {
  const { article, addBlock, removeBlock, reorderBlocks } = useEditorStore()
  const blocks = article?.blocks ?? []

  const newBlock = (isLocked = false) => {
    const block: ContentBlock = {
      id: generateId(),
      type: isLocked ? 'locked' : 'paragraph',
      content: '',
      isLocked,
      order: blocks.length,
    }
    addBlock(block)
  }

  return (
    <div className="space-y-3">
      {blocks.map((block) => (
        <div key={block.id} className="group relative">
          <BlockEditor blockId={block.id} block={block} />
          {/* Remove block */}
          <button
            onClick={() => removeBlock(block.id)}
            className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 flex items-center justify-center bg-terminal-red text-terminal-bg text-xs font-bold"
            title="Remove block"
          >
            ×
          </button>
        </div>
      ))}

      {/* Add block buttons */}
      <div className="flex items-center gap-2 pt-2">
        <button onClick={() => newBlock(false)} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5">
          + add block
        </button>
        <button onClick={() => newBlock(true)} className="btn-amber text-xs px-3 py-1.5 flex items-center gap-1.5">
          <Lock size={11} />
          + locked block
        </button>
      </div>
    </div>
  )
}
