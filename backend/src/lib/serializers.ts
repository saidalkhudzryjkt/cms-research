import type {
  Article,
  AuditAction,
  Category,
  ContentStatus,
  Media,
  Portfolio,
  Prisma,
  Research,
  Tag,
  User,
  UserStatus,
  VaultContent,
  Visibility,
} from "@prisma/client";

type ArticleWithRelations = Article & {
  author: { id: string; username: string; avatar: string | null };
  category: Category;
  tags: Array<{ tag: Tag }>;
};

type PortfolioWithAuthor = Portfolio & {
  author: { id: string; username: string; avatar: string | null };
};

const toLower = <T extends string>(value: T): Lowercase<T> =>
  value.toLowerCase() as Lowercase<T>;

export function serializeArticle(article: ArticleWithRelations) {
  const blocks = Array.isArray(article.contentJson) ? article.contentJson : [];
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    coverImage: article.coverImage ?? undefined,
    category: article.category.slug,
    tags: article.tags.map((entry) => entry.tag.slug),
    visibility: toLower(article.visibility),
    status: toLower(article.status),
    blocks,
    readingTime: article.readingTime,
    views: article.views,
    author: article.author,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
    publishedAt: article.publishedAt?.toISOString(),
  };
}

export function serializePortfolio(item: PortfolioWithAuthor) {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    description: item.description,
    coverImage: item.coverImage ?? undefined,
    type: item.type,
    tags: item.tags,
    links: Array.isArray(item.links) ? item.links : [],
    visibility: toLower(item.visibility),
    featured: item.featured,
    year: item.year,
    articleId: item.articleId ?? undefined,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    author: item.author,
  };
}

export function serializeMedia(item: Media) {
  return {
    id: item.id,
    filename: item.filename,
    url: item.url,
    mimeType: item.mimeType,
    size: item.size,
    alt: item.alt ?? undefined,
    createdAt: item.createdAt.toISOString(),
  };
}

export function serializeUser(user: User & { role: { name: string } }) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role.name,
    avatar: user.avatar ?? undefined,
    status: toLower(user.status),
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function serializeCategory(category: Category) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
  };
}

export function serializeTag(tag: Tag) {
  return {
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
    createdAt: tag.createdAt.toISOString(),
    updatedAt: tag.updatedAt.toISOString(),
  };
}

export function serializeResearch(item: Research & { author: { id: string; username: string } }) {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    abstract: item.abstract,
    body: item.body,
    status: toLower(item.status),
    visibility: toLower(item.visibility),
    author: item.author,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    publishedAt: item.publishedAt?.toISOString(),
  };
}

export function serializeVault(item: VaultContent) {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    summary: item.summary,
    content: item.content,
    tier: item.tier,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

export function normalizeStatus(status: string): ContentStatus {
  return status.toUpperCase() as ContentStatus;
}

export function normalizeVisibility(visibility: string): Visibility {
  return visibility.toUpperCase() as Visibility;
}

export function normalizeUserStatus(status: string): UserStatus {
  return status.toUpperCase() as UserStatus;
}

export function normalizeAuditAction(action: string): AuditAction {
  return action.toUpperCase() as AuditAction;
}

export function asJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}
