import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock, Eye, Calendar, Tag } from "lucide-react";
import { articleApi } from "@/lib/api";
import { BlockRenderer } from "@/components/article/BlockRenderer";
import {
  formatDate,
  stripHtml,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
} from "@/lib/utils";
import { cn } from "@/lib/utils";

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["article", slug],
    queryFn: () => articleApi.getBySlug(slug!),
    enabled: !!slug,
  });

  const article = data?.data.data;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-terminal-muted w-32" />
          <div className="h-8 bg-terminal-muted w-3/4" />
          <div className="h-4 bg-terminal-muted w-full" />
          <div className="h-4 bg-terminal-muted w-5/6" />
        </div>
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center">
        <p className="font-mono text-terminal-red text-sm">
          <span>Error:</span> article not found_
        </p>
        <Link
          to="/articles"
          className="btn-secondary mt-4 inline-block text-xs px-3 py-1.5"
        >
          ← back to articles
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      {/* Back */}
      <Link
        to="/articles"
        className="flex items-center gap-1.5 font-mono text-xs text-terminal-dim hover:text-terminal-green transition-colors mb-6"
      >
        <ArrowLeft size={12} />
        articles
      </Link>

      {/* Cover */}
      {article.coverImage && (
        <div className="mb-6 border border-terminal-border overflow-hidden">
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-64 object-cover opacity-80"
          />
        </div>
      )}

      {/* Meta */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className={cn("tag", CATEGORY_COLORS[article.category])}>
          {CATEGORY_LABELS[article.category]}
        </span>
        <span className="font-mono text-xs text-terminal-dim flex items-center gap-1">
          <Calendar size={10} />
          {formatDate(article.publishedAt ?? article.createdAt)}
        </span>
        <span className="font-mono text-xs text-terminal-dim flex items-center gap-1">
          <Clock size={10} />
          {article.readingTime} min read
        </span>
        <span className="font-mono text-xs text-terminal-dim flex items-center gap-1">
          <Eye size={10} />
          {article.views} views
        </span>
      </div>

      {/* Title */}
      <h1 className="font-display text-3xl font-bold text-terminal-text leading-tight mb-3">
        {article.title}
      </h1>

      {/* Excerpt */}
      <div
        className="text-terminal-dim text-sm leading-relaxed mb-6 border-l-2 border-terminal-green pl-3"
        dangerouslySetInnerHTML={{ __html: article.excerpt }}
      />

      {/* Tags */}
      {article.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-8 pb-6 border-b border-terminal-border">
          <Tag size={11} className="text-terminal-dim mr-1 mt-0.5" />
          {article.tags.map((tag) => (
            <span key={tag} className="tag-muted">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Body */}
      <BlockRenderer blocks={article.blocks} />

      {/* Author */}
      <div className="mt-10 pt-6 border-t border-terminal-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-terminal-green/20 flex items-center justify-center font-mono text-xs text-terminal-green font-bold">
          {article.author.username.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="font-mono text-xs text-terminal-text">
            {article.author.username}
          </p>
          <p className="font-mono text-xs text-terminal-dim">author</p>
        </div>
      </div>
    </div>
  );
}
