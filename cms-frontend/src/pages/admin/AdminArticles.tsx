import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Globe, Lock, Eye } from "lucide-react";
import { articleApi } from "@/lib/api";
import { formatRelative, CATEGORY_LABELS } from "@/lib/utils";
import type { ArticleStatus, ArticleVisibility } from "@/types";
import toast from "react-hot-toast";

export function AdminArticles() {
  const [statusFilter, setStatusFilter] = useState<ArticleStatus | "all">(
    "all",
  );
  const [visFilter, setVisFilter] = useState<ArticleVisibility | "all">("all");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-articles", statusFilter, visFilter],
    queryFn: () =>
      articleApi.list({
        status: statusFilter === "all" ? undefined : statusFilter,
        visibility: visFilter === "all" ? undefined : visFilter,
        limit: 50,
      }),
  });

  const articles = Array.isArray(data?.data?.data) ? data.data.data : [];

  const deleteMut = useMutation({
    mutationFn: (id: string) => articleApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-articles"] });
      toast.success("Article deleted");
    },
  });

  const publishMut = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      published ? articleApi.unpublish(id) : articleApi.publish(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-articles"] }),
  });

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="font-mono text-xs text-terminal-green mb-0.5">
            // articles_manager
          </p>
          <h1 className="font-display text-xl font-bold text-terminal-text">
            Articles
          </h1>
        </div>
        <Link
          to="/admin/editor/new"
          className="btn-primary text-xs px-3 py-2 flex items-center gap-2"
        >
          <Plus size={12} />
          new
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(["all", "draft", "published", "archived"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`font-mono text-xs px-2.5 py-1 border transition-colors ${
              statusFilter === s
                ? "border-terminal-green text-terminal-green bg-terminal-green/10"
                : "border-terminal-border text-terminal-dim hover:text-terminal-text"
            }`}
          >
            {s}
          </button>
        ))}
        <div className="w-px h-6 bg-terminal-border self-center" />
        {(["all", "public", "private"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setVisFilter(v)}
            className={`font-mono text-xs px-2.5 py-1 border transition-colors ${
              visFilter === v
                ? "border-terminal-amber text-terminal-amber bg-terminal-amber/10"
                : "border-terminal-border text-terminal-dim hover:text-terminal-text"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-terminal-border bg-terminal-bg">
              <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">
                title
              </th>
              <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">
                category
              </th>
              <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">
                visibility
              </th>
              <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">
                status
              </th>
              <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">
                views
              </th>
              <th className="text-left px-4 py-2.5 font-mono text-xs text-terminal-dim">
                updated
              </th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-terminal-border">
                  <td colSpan={7} className="px-4 py-3">
                    <div className="h-3 bg-terminal-muted animate-pulse w-full" />
                  </td>
                </tr>
              ))
            ) : articles.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center font-mono text-xs text-terminal-dim"
                >
                  no articles found_
                </td>
              </tr>
            ) : (
              articles.map((article) => (
                <tr
                  key={article.id}
                  className="border-b border-terminal-border last:border-0 hover:bg-terminal-muted/20 transition-colors"
                >
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-sans text-sm text-terminal-text truncate">
                      {article.title}
                    </p>
                    <p className="font-mono text-xs text-terminal-dim truncate">
                      {article.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="tag-muted">
                      {CATEGORY_LABELS[article.category]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {article.visibility === "private" ? (
                      <span className="tag-amber flex items-center gap-1 w-fit">
                        <Lock size={9} />
                        private
                      </span>
                    ) : (
                      <span className="tag-green flex items-center gap-1 w-fit">
                        <Globe size={9} />
                        public
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`tag tag-${article.status === "published" ? "green" : article.status === "draft" ? "amber" : "muted"}`}
                    >
                      {article.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-terminal-dim flex items-center gap-1">
                    <Eye size={10} />
                    {article.views}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-terminal-dim">
                    {formatRelative(article.updatedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/editor/${article.id}`}
                        className="text-terminal-cyan hover:text-terminal-green transition-colors"
                        title="Edit"
                      >
                        <Edit size={13} />
                      </Link>
                      <button
                        onClick={() =>
                          publishMut.mutate({
                            id: article.id,
                            published: article.status === "published",
                          })
                        }
                        className={`transition-colors ${article.status === "published" ? "text-terminal-amber hover:text-terminal-red" : "text-terminal-dim hover:text-terminal-green"}`}
                        title={
                          article.status === "published"
                            ? "Unpublish"
                            : "Publish"
                        }
                      >
                        <Globe size={13} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Delete this article?"))
                            deleteMut.mutate(article.id);
                        }}
                        className="text-terminal-dim hover:text-terminal-red transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
