import type {
  Article,
  ArticlePreview,
  PortfolioItem,
  User,
  PaginatedResponse,
  ApiResponse,
} from "@/types";

// ─── Mock User ────────────────────────────────────────────────────────────────
export const MOCK_USER: User = {
  id: "u1",
  username: "admin",
  email: "admin@cmd-research.dev",
  role: "admin",
  createdAt: "2024-01-01T00:00:00Z",
};

// ─── Mock Articles ────────────────────────────────────────────────────────────
export const MOCK_ARTICLES: Article[] = [
  {
    id: "1",
    title: "Fermentation Formula v3.0 — Optimization Notes",
    slug: "fermentation-formula-v3",
    excerpt:
      "Updated yield calculations and substrate ratios for batch production. Critical improvements to pH buffering strategy under anaerobic conditions.",
    category: "research",
    tags: ["biochemistry", "fermentation", "proprietary"],
    visibility: "private",
    status: "published",
    readingTime: 8,
    views: 0,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-04-15T00:00:00Z",
    updatedAt: "2025-04-28T00:00:00Z",
    publishedAt: "2025-04-28T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>This document covers the third iteration of our fermentation optimization process, focusing on substrate efficiency and contamination prevention under anaerobic conditions.</p>",
      },
      {
        id: "b2",
        type: "locked",
        order: 2,
        isLocked: true,
        lockLabel: "Proprietary Formula — Owner Only",
        content:
          "<h2>Substrate Ratios</h2><p><strong>Carbon source:</strong> 45g/L glucose<br/><strong>Nitrogen:</strong> 8g/L ammonium sulfate<br/><strong>pH buffer:</strong> 0.1M sodium phosphate at 6.8</p><p>Critical: maintain 37°C ± 0.5°C throughout entire incubation period.</p>",
      },
      {
        id: "b3",
        type: "paragraph",
        order: 3,
        isLocked: false,
        content:
          "<p>Yield improvements of <strong>34%</strong> observed over v2.1 baseline under controlled laboratory conditions with n=12 replicates.</p>",
      },
    ],
  },
  {
    id: "2",
    title: "Building CMD Aesthetic UIs with React",
    slug: "cmd-aesthetic-react",
    excerpt:
      "A deep dive into terminal-inspired design systems — monospace fonts, minimal color palette, maximum information density.",
    category: "documentation",
    tags: ["react", "design", "frontend", "ux"],
    visibility: "public",
    status: "published",
    readingTime: 6,
    views: 1420,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-03-10T00:00:00Z",
    updatedAt: "2025-04-01T00:00:00Z",
    publishedAt: "2025-03-10T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>Terminal interfaces have always prioritized information over decoration. This constraint is their greatest strength — every pixel must earn its place.</p>",
      },
      {
        id: "b2",
        type: "heading",
        order: 2,
        isLocked: false,
        content: "<h2>Typography as Infrastructure</h2>",
      },
      {
        id: "b3",
        type: "paragraph",
        order: 3,
        isLocked: false,
        content:
          "<p>Monospace fonts force alignment. Every character occupies identical width, creating natural grids without CSS overhead.</p>",
      },
      {
        id: "b4",
        type: "code",
        order: 4,
        isLocked: false,
        content:
          'const theme = {\n  font: "JetBrains Mono",\n  bg: "#0a0e0f",\n  accent: "#00c896",\n  text: "#e8eaec"\n}',
      },
    ],
  },
  {
    id: "3",
    title: "Mycelium Network Communication Patterns",
    slug: "mycelium-network-signals",
    excerpt:
      "Field observations from 6 months of forest monitoring. Electrical signal propagation between mycelium networks under environmental stress conditions.",
    category: "research",
    tags: ["biology", "networks", "field-research", "mycelium"],
    visibility: "public",
    status: "published",
    readingTime: 12,
    views: 892,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-02-20T00:00:00Z",
    updatedAt: "2025-03-15T00:00:00Z",
    publishedAt: "2025-02-20T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>Monitoring stations placed at 12 coordinate points across 2 hectares of old-growth mixed forest in highland zone.</p>",
      },
      {
        id: "b2",
        type: "locked",
        order: 2,
        isLocked: true,
        lockLabel: "Proprietary Detection Method — Owner Only",
        content:
          "<p>Electrical signal detection via custom mylar-coated probes at 0.3mm insertion depth. Sampling rate: 10kHz. Signal amplification factor: 10^4.</p>",
      },
      {
        id: "b3",
        type: "paragraph",
        order: 3,
        isLocked: false,
        content:
          "<p>Clear signal propagation detected across 40cm distances within 200ms under controlled drought stress conditions.</p>",
      },
    ],
  },
  {
    id: "4",
    title: "Data Visualization Portfolio 2024",
    slug: "data-viz-portfolio-2024",
    excerpt:
      "Collection of data visualization projects built with D3.js and Observable. Five interactive explorations of complex real-world datasets.",
    category: "portfolio",
    tags: ["dataviz", "d3", "observable", "interactive"],
    visibility: "public",
    status: "published",
    readingTime: 5,
    views: 3201,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-01-05T00:00:00Z",
    updatedAt: "2025-01-20T00:00:00Z",
    publishedAt: "2025-01-05T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>Five major visualization projects completed in 2024, spanning climate data trends, economic inequality indicators, and network graph topologies.</p>",
      },
      {
        id: "b2",
        type: "paragraph",
        order: 2,
        isLocked: false,
        content:
          "<p>Climate displacement model received coverage from two independent researchers and was cited in a working paper on migration patterns.</p>",
      },
    ],
  },
  {
    id: "5",
    title: "DNA Extraction Protocol — High-Polysaccharide Plant Tissues",
    slug: "dna-extraction-plant",
    excerpt:
      "Optimized CTAB-based extraction for high-polysaccharide tissues. Proprietary modifications achieving 3x standard yield improvement.",
    category: "research",
    tags: ["molecular-biology", "protocol", "proprietary"],
    visibility: "private",
    status: "draft",
    readingTime: 10,
    views: 0,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-04-28T00:00:00Z",
    updatedAt: "2025-04-30T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>Standard CTAB buffer components supplemented with proprietary additives. Full reagent list in locked section.</p>",
      },
      {
        id: "b2",
        type: "locked",
        order: 2,
        isLocked: true,
        lockLabel: "Modified Protocol Steps — Owner Only",
        content:
          "<ol><li>Add 2% β-mercaptoethanol to 2x CTAB buffer</li><li>Incubate at 65°C for 90min (vs 60min standard)</li><li>Pre-precipitation: add 0.3 volumes 5M NaCl before chloroform step</li></ol>",
      },
    ],
  },
  {
    id: "6",
    title: "React Query v5 — Migration Guide & Patterns",
    slug: "react-query-v5-migration",
    excerpt:
      "Comprehensive guide to migrating from React Query v4 to v5. Breaking changes, new patterns, and performance improvements.",
    category: "documentation",
    tags: ["react", "react-query", "typescript", "guide"],
    visibility: "public",
    status: "published",
    readingTime: 9,
    views: 2140,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-01-20T00:00:00Z",
    updatedAt: "2025-02-01T00:00:00Z",
    publishedAt: "2025-01-20T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>React Query v5 introduces significant API changes that improve type safety and bundle size. This guide covers all breaking changes with migration examples.</p>",
      },
    ],
  },
  {
    id: "7",
    title: "Substrate Optimization for Anaerobic Fermentation",
    slug: "substrate-optimization-anaerobic",
    excerpt:
      "Deep analysis of carbon-to-nitrogen ratios and their effect on yield efficiency in closed bioreactor systems.",
    category: "research",
    tags: ["biochemistry", "bioreactor", "optimization"],
    visibility: "private",
    status: "published",
    readingTime: 15,
    views: 0,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-03-01T00:00:00Z",
    updatedAt: "2025-03-20T00:00:00Z",
    publishedAt: "2025-03-01T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>Analysis of C:N ratios across 24 experimental runs in 10L bioreactor setup.</p>",
      },
      {
        id: "b2",
        type: "locked",
        order: 2,
        isLocked: true,
        lockLabel: "Experimental Data — Owner Only",
        content:
          "<p>Optimal C:N ratio determined at 25:1 with glucose as primary carbon source. Secondary substrate addition at 48h improves final yield by 18%.</p>",
      },
    ],
  },
  {
    id: "8",
    title: "TypeScript Strict Mode — Practical Patterns",
    slug: "typescript-strict-mode-patterns",
    excerpt:
      "Real-world patterns for working with TypeScript strict mode without fighting the compiler. Utility types, guards, and inference tricks.",
    category: "blog",
    tags: ["typescript", "patterns", "developer-experience"],
    visibility: "public",
    status: "published",
    readingTime: 7,
    views: 1850,
    author: { id: "u1", username: "admin" },
    createdAt: "2025-02-10T00:00:00Z",
    updatedAt: "2025-02-15T00:00:00Z",
    publishedAt: "2025-02-10T00:00:00Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        order: 1,
        isLocked: false,
        content:
          "<p>TypeScript strict mode catches real bugs, but fighting the compiler wastes time. These patterns make strict mode productive.</p>",
      },
    ],
  },
];

// ─── Mock Portfolio ───────────────────────────────────────────────────────────
export const MOCK_PORTFOLIO: PortfolioItem[] = [
  {
    id: "p1",
    title: "Climate Displacement Visualization",
    slug: "climate-displacement-viz",
    description:
      "Interactive D3.js visualization mapping climate-driven displacement patterns across Southeast Asia from 2000–2024.",
    type: "project",
    tags: ["d3", "dataviz", "climate", "interactive"],
    links: [
      { label: "live demo", url: "#" },
      { label: "github", url: "#" },
    ],
    visibility: "public",
    featured: true,
    year: 2024,
    createdAt: "2024-06-01T00:00:00Z",
    updatedAt: "2024-12-01T00:00:00Z",
    author: {
      id: "u1",
      username: "admin",
      avatar: undefined,
    },
  },
  {
    id: "p2",
    title: "Bioreactor Monitoring Dashboard",
    slug: "bioreactor-dashboard",
    description:
      "Real-time monitoring system for fermentation parameters. WebSocket-based live updates with anomaly detection alerts.",
    type: "experiment",
    tags: ["react", "websocket", "monitoring", "biochemistry"],
    links: [{ label: "case study", url: "#" }],
    visibility: "public",
    featured: true,
    year: 2024,
    createdAt: "2024-03-01T00:00:00Z",
    updatedAt: "2024-09-01T00:00:00Z",
    author: {
      id: "u1",
      username: "admin",
      avatar: undefined,
    },
  },
  {
    id: "p3",
    title: "Mycelium Signal Analysis Tool",
    slug: "mycelium-signal-analysis",
    description:
      "Python + React tool for processing and visualizing electrical signals from mycelium network probes.",
    type: "research",
    tags: ["python", "signal-processing", "biology", "react"],
    links: [{ label: "paper", url: "#" }],
    visibility: "public",
    featured: false,
    year: 2025,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-03-01T00:00:00Z",
    author: {
      id: "u1",
      username: "admin",
      avatar: undefined,
    },
  },
  {
    id: "p4",
    title: "Quantum Circuit Simulator",
    slug: "quantum-circuit-sim",
    description:
      "Browser-based quantum circuit simulator with visual representation and state vector analysis.",
    type: "project",
    tags: ["quantum", "simulation", "javascript", "visualization"],
    links: [
      { label: "live demo", url: "#" },
      { label: "github", url: "#" },
    ],
    visibility: "public",
    featured: true,
    year: 2024,
    createdAt: "2024-02-28T00:00:00Z",
    updatedAt: "2024-10-15T00:00:00Z",
    author: {
      id: "u1",
      username: "admin",
      avatar: undefined,
    },
  },
  {
    id: "p5",
    title: "Network Graph Explorer",
    slug: "network-graph-explorer",
    description:
      "Force-directed graph visualization for exploring complex relational datasets. Supports up to 10k nodes with WebGL rendering.",
    type: "project",
    tags: ["d3", "webgl", "graph", "visualization"],
    links: [
      { label: "live demo", url: "#" },
      { label: "github", url: "#" },
    ],
    visibility: "public",
    featured: false,
    year: 2023,
    createdAt: "2023-08-01T00:00:00Z",
    updatedAt: "2023-12-01T00:00:00Z",
    author: {
      id: "u1",
      username: "admin",
      avatar: undefined,
    },
  },
  {
    id: "p6",
    title: "AR Navigation System",
    slug: "ar-navigation",
    description:
      "Indoor navigation system using AR overlays and beacon triangulation for complex building layouts.",
    type: "experiment",
    tags: ["ar", "navigation", "beacon", "mobile"],
    links: [],
    visibility: "private",
    featured: false,
    year: 2024,
    createdAt: "2024-08-05T00:00:00Z",
    updatedAt: "2024-12-10T00:00:00Z",
    author: {
      id: "u1",
      username: "admin",
      avatar: undefined,
    },
  },
];

// ─── Utility Functions ───────────────────────────────────────────────────────────
function paginated<T>(
  data: T[],
  page = 1,
  limit = 20,
): { data: PaginatedResponse<T> } {
  const start = (page - 1) * limit;
  const sliced = data.slice(start, start + limit);
  return {
    data: {
      data: sliced,
      total: data.length,
      page,
      limit,
      hasMore: start + limit < data.length,
    },
  };
}

function single<T>(data: T): { data: ApiResponse<T> } {
  return { data: { data } };
}

// ─── Mock API ─────────────────────────────────────────────────────────────────
export const mockArticleApi = {
  list: (filters?: {
    visibility?: string;
    status?: string;
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    let items = [...MOCK_ARTICLES];
    if (filters?.visibility)
      items = items.filter((a) => a.visibility === filters.visibility);
    if (filters?.status)
      items = items.filter((a) => a.status === filters.status);
    if (filters?.category)
      items = items.filter((a) => a.category === filters.category);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tags.some((t) => t.includes(q)),
      );
    }
    // Strip blocks for list view
    const previews = items.map(({ blocks: _blocks, ...rest }) => rest);
    return Promise.resolve(paginated(previews, filters?.page, filters?.limit));
  },

  getBySlug: (slug: string) => {
    const article = MOCK_ARTICLES.find((a) => a.slug === slug);
    if (!article) return Promise.reject(new Error("Not found"));
    return Promise.resolve(single(article));
  },

  getById: (id: string) => {
    const article = MOCK_ARTICLES.find((a) => a.id === id);
    if (!article) return Promise.reject(new Error("Not found"));
    return Promise.resolve(single(article));
  },

  create: (data: Partial<Article>) => {
    const article = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Article;
    MOCK_ARTICLES.push(article);
    return Promise.resolve(single(article));
  },

  update: (id: string, data: Partial<Article>) => {
    const idx = MOCK_ARTICLES.findIndex((a) => a.id === id);
    if (idx === -1) return Promise.reject(new Error("Not found"));
    MOCK_ARTICLES[idx] = {
      ...MOCK_ARTICLES[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return Promise.resolve(single(MOCK_ARTICLES[idx]));
  },

  delete: (id: string) => {
    const idx = MOCK_ARTICLES.findIndex((a) => a.id === id);
    if (idx !== -1) MOCK_ARTICLES.splice(idx, 1);
    return Promise.resolve({ data: { message: "deleted" } });
  },

  publish: (id: string) =>
    mockArticleApi.update(id, {
      status: "published",
      publishedAt: new Date().toISOString(),
    }),
  unpublish: (id: string) => mockArticleApi.update(id, { status: "draft" }),
};

export const mockPortfolioApi = {
  list: (visibility?: string) => {
    let items = [...MOCK_PORTFOLIO];
    if (visibility) items = items.filter((p) => p.visibility === visibility);
    return Promise.resolve(paginated(items));
  },
  getBySlug: (slug: string) => {
    const item = MOCK_PORTFOLIO.find((p) => p.slug === slug);
    if (!item) return Promise.reject(new Error("Not found"));
    return Promise.resolve(single(item));
  },
  create: (data: Partial<PortfolioItem>) => {
    const item = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as PortfolioItem;
    MOCK_PORTFOLIO.push(item);
    return Promise.resolve(single(item));
  },
  update: (id: string, data: Partial<PortfolioItem>) => {
    const idx = MOCK_PORTFOLIO.findIndex((p) => p.id === id);
    if (idx === -1) return Promise.reject(new Error("Not found"));
    MOCK_PORTFOLIO[idx] = { ...MOCK_PORTFOLIO[idx], ...data };
    return Promise.resolve(single(MOCK_PORTFOLIO[idx]));
  },
  delete: (id: string) => {
    const idx = MOCK_PORTFOLIO.findIndex((p) => p.id === id);
    if (idx !== -1) MOCK_PORTFOLIO.splice(idx, 1);
    return Promise.resolve({ data: { message: "deleted" } });
  },
};

export const mockAuthApi = {
  register: (data: { username: string; email: string; password: string }) => {
    // Simulate registration validation
    if (data.username === "admin" || data.email === "admin@cmd-research.dev") {
      return Promise.reject({
        response: { status: 400, data: { message: "Username or email already taken" } },
      });
    }
    
    const newUser: User = {
      id: `u${Date.now()}`,
      username: data.username,
      email: data.email,
      role: "editor",
      createdAt: new Date().toISOString(),
    };
    
    return Promise.resolve(single({ user: newUser }));
  },
  login: (_email: string, password: string) => {
    if (password === "cmd2025") {
      return Promise.resolve(
        single({ user: MOCK_USER, token: "mock-jwt-token" }),
      );
    }
    return Promise.reject({
      response: { status: 401, data: { message: "Invalid credentials" } },
    });
  },
  me: () => Promise.resolve(single(MOCK_USER)),
  logout: () => Promise.resolve({ data: { message: "logged out" } }),
};

export const mockStatsApi = {
  dashboard: () =>
    Promise.resolve(
      single({
        totalArticles: MOCK_ARTICLES.length,
        publishedArticles: MOCK_ARTICLES.filter((a) => a.status === "published")
          .length,
        draftArticles: MOCK_ARTICLES.filter((a) => a.status === "draft")
          .length,
        privateArticles: MOCK_ARTICLES.filter((a) => a.visibility === "private")
          .length,
        totalViews: MOCK_ARTICLES.reduce((s, a) => s + a.views, 0),
        totalPortfolioItems: MOCK_PORTFOLIO.length,
        totalResearch: 3,
        totalVault: 5,
        totalUsers: 12,
        activeUsers: 8,
        growth: {
          articlesLast7Days: 2,
          articlesLast30Days: 5,
          viewsLast7Days: 150,
          viewsLast30Days: 450,
        },
        categories: [
          { id: "cat1", name: "Research", slug: "research", articleCount: 8 },
          { id: "cat2", name: "Documentation", slug: "documentation", articleCount: 4 },
          { id: "cat3", name: "Portfolio", slug: "portfolio", articleCount: 2 },
        ],
        media: {
          totalFiles: 25,
          totalSize: 1024 * 1024 * 15, // 15MB
        },
        recentArticles: MOCK_ARTICLES.slice(0, 5).map(
          ({ blocks: _b, ...rest }) => rest,
        ),
        recentActivity: [
          { id: "1", action: "CREATE", entity: "article", metadata: {}, createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), user: { id: "u1", username: "admin" } },
          { id: "2", action: "UPDATE", entity: "portfolio", metadata: {}, createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), user: { id: "u1", username: "admin" } },
          { id: "3", action: "LOGIN", entity: "auth", metadata: {}, createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), user: { id: "u2", username: "editor" } },
        ],
      }),
    ),
};
