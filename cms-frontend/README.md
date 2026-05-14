# CMD Research Portal — Frontend

Terminal-aesthetic CMS frontend built with React 18 + Vite + TypeScript.

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 18 + Vite |
| Language | TypeScript |
| Styling | Tailwind CSS (custom terminal theme) |
| Routing | React Router v6 |
| State | Zustand (auth, editor) |
| Server state | TanStack React Query v5 |
| Rich text | Tiptap v2 |
| HTTP | Axios |
| Toast | react-hot-toast |

## Project Structure

```
src/
├── components/
│   ├── article/
│   │   ├── ArticleCard.tsx       # Card for listings
│   │   ├── BlockRenderer.tsx     # Renders article blocks
│   │   └── LockedBlock.tsx       # Private/locked block UI
│   ├── editor/
│   │   └── ArticleBlocksEditor.tsx  # Tiptap block editor
│   └── layout/
│       ├── AdminLayout.tsx       # Admin sidebar layout
│       ├── AuthGuard.tsx         # Route protection
│       └── PublicNav.tsx         # Public nav bar
├── lib/
│   ├── api.ts                    # Axios API client
│   └── utils.ts                  # Helpers
├── pages/
│   ├── public/
│   │   ├── HomePage.tsx
│   │   ├── ArticlesPage.tsx
│   │   ├── ArticleDetailPage.tsx
│   │   └── PortfolioPage.tsx
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── VaultPage.tsx         # Private articles portal
│   └── admin/
│       ├── AdminDashboard.tsx
│       ├── AdminArticles.tsx     # Article management table
│       ├── AdminEditor.tsx       # Full article editor
│       ├── AdminPortfolio.tsx
│       ├── AdminMedia.tsx        # Media library with drag & drop
│       └── AdminSettings.tsx
├── stores/
│   ├── authStore.ts              # JWT auth + persist
│   └── editorStore.ts            # CMS editor state
├── types/
│   └── index.ts                  # All TypeScript types
├── App.tsx                       # Route definitions
└── main.tsx                      # Entry point
```

## Routes

### Public (no auth)
- `/` — Home with latest articles
- `/articles` — Article listing with filters
- `/articles/:slug` — Article detail
- `/portfolio` — Portfolio grid

### Auth required
- `/login` — Login page
- `/vault` — Private articles listing
- `/private/:slug` — Private article detail

### Admin only
- `/admin` — Dashboard with stats
- `/admin/articles` — Article management
- `/admin/editor/:id` — Article editor (new or edit)
- `/admin/portfolio` — Portfolio management
- `/admin/media` — Media library
- `/admin/settings` — Site & account settings

## Key Features

### Article Visibility
- `public` — Accessible without login
- `private` — Requires authentication (`/vault`, `/private/:slug`)

### Block-level Locking
Articles are composed of **blocks**. Each block can individually be:
- `isLocked: false` — Visible to everyone (if article is public) or authenticated users (if article is private)
- `isLocked: true` — Blurred/hidden with a lock overlay; only visible when authenticated

In the editor (`AdminEditor`), each block has a **lock button** in its toolbar. Locked blocks also show a customizable `lockLabel`.

### Auth Flow
1. JWT token stored in cookie + Zustand (persisted to localStorage)
2. `AuthGuard` component wraps protected routes
3. `adminOnly` flag for admin-only routes
4. Auto-redirect to `/login` on 401

## Getting Started

```bash
npm install
npm run dev
```

Backend must be running at `localhost:8000` (proxied via `/api`).

## Environment

The Vite proxy in `vite.config.ts` forwards `/api/*` to `http://localhost:8000`.
For production, set `VITE_API_BASE_URL` or configure your reverse proxy.
