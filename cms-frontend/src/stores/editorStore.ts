import { create } from 'zustand'
import type { Article, ContentBlock } from '@/types'

interface EditorStore {
  article: Partial<Article> | null
  isDirty: boolean
  isSaving: boolean
  lastSaved: string | null

  setArticle: (article: Partial<Article>) => void
  updateField: <K extends keyof Article>(key: K, value: Article[K]) => void
  updateBlock: (blockId: string, updates: Partial<ContentBlock>) => void
  addBlock: (block: ContentBlock) => void
  removeBlock: (blockId: string) => void
  reorderBlocks: (blocks: ContentBlock[]) => void
  toggleBlockLock: (blockId: string) => void
  setIsSaving: (v: boolean) => void
  setLastSaved: (t: string) => void
  setDirty: (v: boolean) => void
  reset: () => void
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  article: null,
  isDirty: false,
  isSaving: false,
  lastSaved: null,

  setArticle: (article) => set({ article, isDirty: false }),

  updateField: (key, value) =>
    set((s) => ({
      article: { ...s.article, [key]: value },
      isDirty: true,
    })),

  updateBlock: (blockId, updates) =>
    set((s) => ({
      article: {
        ...s.article,
        blocks: s.article?.blocks?.map((b) =>
          b.id === blockId ? { ...b, ...updates } : b
        ),
      },
      isDirty: true,
    })),

  addBlock: (block) =>
    set((s) => ({
      article: {
        ...s.article,
        blocks: [...(s.article?.blocks ?? []), block],
      },
      isDirty: true,
    })),

  removeBlock: (blockId) =>
    set((s) => ({
      article: {
        ...s.article,
        blocks: s.article?.blocks?.filter((b) => b.id !== blockId),
      },
      isDirty: true,
    })),

  reorderBlocks: (blocks) =>
    set((s) => ({
      article: { ...s.article, blocks },
      isDirty: true,
    })),

  toggleBlockLock: (blockId) => {
    const { article } = get()
    set({
      article: {
        ...article,
        blocks: article?.blocks?.map((b) =>
          b.id === blockId ? { ...b, isLocked: !b.isLocked } : b
        ),
      },
      isDirty: true,
    })
  },

  setIsSaving: (v) => set({ isSaving: v }),
  setLastSaved: (t) => set({ lastSaved: t }),
  setDirty: (v) => set({ isDirty: v }),
  reset: () => set({ article: null, isDirty: false, isSaving: false, lastSaved: null }),
}))
