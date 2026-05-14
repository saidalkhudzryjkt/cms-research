// ─── Auth ──────────────────────────────────────────────────────────────────
export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
  avatar?: string
  createdAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

// ─── Content Blocks ─────────────────────────────────────────────────────────
export type BlockType =
  | 'paragraph'
  | 'heading'
  | 'code'
  | 'image'
  | 'quote'
  | 'callout'
  | 'locked' // private/locked block

export interface ContentBlock {
  id: string
  type: BlockType
  content: string       // HTML or plain text
  isLocked: boolean     // true = private, only visible when authenticated
  lockLabel?: string    // e.g. "Research Formula — Members Only"
  order: number
}

// ─── Article ─────────────────────────────────────────────────────────────────
export type ArticleVisibility = 'public' | 'private'
export type ArticleStatus = 'draft' | 'published' | 'archived'
export type ArticleCategory = 'research' | 'documentation' | 'portfolio' | 'blog' | 'note'

export interface Article {
  id: string
  title: string
  slug: string
  excerpt: string
  coverImage?: string
  category: ArticleCategory
  tags: string[]
  visibility: ArticleVisibility  // public = anyone can see; private = login required
  status: ArticleStatus
  blocks: ContentBlock[]         // body as blocks (some can be locked)
  readingTime: number            // minutes
  views: number
  author: Pick<User, 'id' | 'username' | 'avatar'>
  createdAt: string
  updatedAt: string
  publishedAt?: string
}

// Article for list views (without full blocks)
export type ArticlePreview = Omit<Article, 'blocks'>

// ─── Portfolio ────────────────────────────────────────────────────────────────
export type PortfolioType = 'project' | 'research' | 'publication' | 'experiment'

export interface PortfolioItem {
  id: string
  title: string
  slug: string
  description: string
  coverImage?: string
  type: PortfolioType
  tags: string[]
  links: { label: string; url: string }[]
  visibility: ArticleVisibility
  featured: boolean
  year: number
  articleId?: string  // linked article
  author: Pick<User, 'id' | 'username' | 'avatar'>
  createdAt: string
  updatedAt: string
}

// ─── Media ────────────────────────────────────────────────────────────────────
export interface MediaFile {
  id: string
  filename: string
  url: string
  mimeType: string
  size: number
  alt?: string
  createdAt: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  createdAt: string
  updatedAt: string
}

export interface TagEntity {
  id: string
  name: string
  slug: string
  createdAt: string
  updatedAt: string
}

export interface ResearchItem {
  id: string
  title: string
  slug: string
  abstract: string
  body: unknown
  status: ArticleStatus
  visibility: ArticleVisibility
  author: Pick<User, 'id' | 'username'>
  createdAt: string
  updatedAt: string
  publishedAt?: string
}

export interface VaultItem {
  id: string
  title: string
  slug: string
  summary: string
  content: unknown
  tier: string
  createdAt: string
  updatedAt: string
}

// ─── API Response Wrappers ────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

// ─── Filters ──────────────────────────────────────────────────────────────────
export interface ArticleFilters {
  category?: ArticleCategory
  status?: ArticleStatus
  visibility?: ArticleVisibility
  tag?: string
  search?: string
  page?: number
  limit?: number
}

// ─── Editor ──────────────────────────────────────────────────────────────────
export interface EditorState {
  article: Partial<Article> | null
  isDirty: boolean
  isSaving: boolean
  lastSaved?: string
}

// ─── Navigation ──────────────────────────────────────────────────────────────
export interface NavItem {
  label: string
  path: string
  icon?: string
  adminOnly?: boolean
}
