import { Link } from "react-router-dom";
import { Lock, Clock, Eye, ArrowRight } from "lucide-react";
import type { ArticlePreview } from "@/types";
import {
  formatDate,
  truncate,
  stripHtml,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
} from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Props {
  article: ArticlePreview;
  showPrivateIndicator?: boolean;
}

export function ArticleCard({ article, showPrivateIndicator = false }: Props) {
  const isPrivate = article.visibility === "private";
  const path = isPrivate
    ? `/private/${article.slug}`
    : `/articles/${article.slug}`;

  return (
    <Link
      to={path}
      className="group block bg-white border border-terminal-border hover:border-terminal-green/50 hover:shadow-sm transition-all duration-200 rounded-sm animate-fade-in"
    >
      {/* Cover image */}
      {article.coverImage && (
        <div className="overflow-hidden h-44 border-b border-terminal-border rounded-t-sm">
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-center gap-2 mb-3">
          <span className={cn("tag", CATEGORY_COLORS[article.category])}>
            {CATEGORY_LABELS[article.category]}
          </span>
          {isPrivate && showPrivateIndicator && (
            <span className="tag-amber flex items-center gap-1">
              <Lock size={9} />
              Private
            </span>
          )}
          {article.status === "draft" && (
            <span className="tag-amber">Draft</span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-display text-lg font-semibold text-terminal-text group-hover:text-terminal-green transition-colors leading-snug mb-2">
          {article.title}
        </h3>

        {/* Excerpt */}
        <p className="font-sans text-sm text-terminal-dim leading-relaxed mb-4">
          {truncate(stripHtml(article.excerpt), 120)}
        </p>

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {article.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag-muted">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-terminal-border">
          <div className="flex items-center gap-3 font-mono text-xs text-terminal-dim">
            <span>{formatDate(article.createdAt)}</span>
            <span className="flex items-center gap-1">
              <Clock size={10} />
              {article.readingTime}m
            </span>
            <span className="flex items-center gap-1">
              <Eye size={10} />
              {article.views}
            </span>
          </div>
          <ArrowRight
            size={14}
            className="text-terminal-dim group-hover:text-terminal-green group-hover:translate-x-1 transition-all duration-150"
          />
        </div>
      </div>
    </Link>
  );
}
