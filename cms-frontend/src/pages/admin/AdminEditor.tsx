import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Save,
  Globe,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ChevronDown,
  Tag,
  Image as ImageIcon,
  Settings2,
} from "lucide-react";
import { articleApi } from "@/lib/api";
import { useEditorStore } from "@/stores/editorStore";
import { ArticleBlocksEditor } from "@/components/editor/ArticleBlocksEditor";
import { slugify, generateId } from "@/lib/utils";
import type { Article, ArticleCategory, ArticleVisibility } from "@/types";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

const categories: ArticleCategory[] = [
  "research",
  "documentation",
  "portfolio",
  "blog",
  "note",
];

export function AdminEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const navigate = useNavigate();
  const {
    article,
    setArticle,
    updateField,
    isDirty,
    isSaving,
    setIsSaving,
    setLastSaved,
    setDirty,
    reset,
  } = useEditorStore();
  const [tagInput, setTagInput] = useState("");
  const [sidebarTab, setSidebarTab] = useState<"meta" | "blocks" | "settings">(
    "meta",
  );
  const [previewMode, setPreviewMode] = useState(false);

  // Load existing article
  const { data } = useQuery({
    queryKey: ["article-edit", id],
    queryFn: () => articleApi.getById(id!),
    enabled: !isNew && !!id,
  });

  useEffect(() => {
    if (isNew) {
      setArticle({
        title: "",
        slug: "",
        excerpt: "",
        category: "research",
        tags: [],
        visibility: "public",
        status: "draft",
        blocks: [],
        coverImage: "",
      });
    } else if (data?.data.data) {
      setArticle(data.data.data);
    }
    return () => reset();
  }, [isNew, data]);

  const saveMut = useMutation({
    mutationFn: async () => {
      if (!article) return;
      setIsSaving(true);
      if (isNew) {
        return articleApi.create(article);
      } else {
        return articleApi.update(id!, article);
      }
    },
    onSuccess: (res) => {
      const saved = res?.data.data;
      if (saved && isNew)
        navigate(`/admin/editor/${saved.id}`, { replace: true });
      setLastSaved(new Date().toISOString());
      setDirty(false);
      toast.success("Saved!");
    },
    onError: () => toast.error("Save failed"),
    onSettled: () => setIsSaving(false),
  });

  const publishMut = useMutation({
    mutationFn: () => articleApi.publish(id!),
    onSuccess: () => {
      updateField("status", "published");
      toast.success("Published!");
    },
  });

  const handleTitleChange = (v: string) => {
    updateField("title", v);
    if (isNew) updateField("slug", slugify(v));
  };

  const addTag = () => {
    if (!tagInput.trim()) return;
    const tags = [...(article?.tags ?? []), tagInput.trim()];
    updateField("tags", tags);
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    updateField(
      "tags",
      (article?.tags ?? []).filter((t) => t !== tag),
    );
  };

  if (!article)
    return (
      <div className="p-6 font-mono text-xs text-terminal-dim animate-pulse">
        loading editor_
      </div>
    );

  return (
    <div className="flex h-full overflow-hidden">
      {/* Main editor area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-terminal-border bg-terminal-surface flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/admin/articles")}
              className="text-terminal-dim hover:text-terminal-text"
            >
              <ArrowLeft size={15} />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-terminal-dim">
                {isNew ? "new article" : article.slug}
              </span>
              {isDirty && (
                <span className="dot-draft" title="Unsaved changes" />
              )}
              {isSaving && (
                <span className="font-mono text-xs text-terminal-amber animate-pulse">
                  saving...
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={cn(
                "flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 border transition-colors",
                previewMode
                  ? "border-terminal-cyan text-terminal-cyan"
                  : "border-terminal-border text-terminal-dim hover:text-terminal-text",
              )}
            >
              {previewMode ? <EyeOff size={12} /> : <Eye size={12} />}
              preview
            </button>
            <button
              onClick={() => saveMut.mutate()}
              disabled={isSaving}
              className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
            >
              <Save size={12} />
              save
            </button>
            {!isNew && article.status !== "published" && (
              <button
                onClick={() => publishMut.mutate()}
                className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5"
              >
                <Globe size={12} />
                publish
              </button>
            )}
            {article.status === "published" && (
              <span className="tag-green flex items-center gap-1">
                <Globe size={9} />
                published
              </span>
            )}
          </div>
        </div>

        {/* Editor body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Title */}
          <input
            type="text"
            placeholder="Article title..."
            value={article.title ?? ""}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="w-full bg-transparent font-display text-3xl font-bold text-terminal-text placeholder:text-terminal-muted outline-none border-none mb-3 resize-none"
          />

          {/* Slug */}
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-terminal-border">
            <span className="font-mono text-xs text-terminal-dim">slug:</span>
            <input
              type="text"
              value={article.slug ?? ""}
              onChange={(e) => updateField("slug", slugify(e.target.value))}
              className="input-cmd text-xs py-1 flex-1 max-w-xs border-transparent bg-terminal-bg"
            />
          </div>

          {/* Excerpt */}
          <div className="mb-6">
            <label className="font-mono text-xs text-terminal-dim block mb-1">
              excerpt
            </label>
            <textarea
              placeholder="Short description of this article..."
              value={article.excerpt ?? ""}
              onChange={(e) => updateField("excerpt", e.target.value)}
              rows={2}
              className="input-cmd text-sm resize-none"
            />
          </div>

          {/* Blocks editor */}
          <div>
            <div className="font-mono text-xs text-terminal-dim mb-3">
              // body_blocks
            </div>
            <ArticleBlocksEditor />
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <aside className="w-64 flex-shrink-0 border-l border-terminal-border bg-terminal-surface flex flex-col overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-terminal-border">
          {(["meta", "settings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSidebarTab(tab)}
              className={cn(
                "flex-1 py-2.5 font-mono text-xs transition-colors",
                sidebarTab === tab
                  ? "text-terminal-green border-b-2 border-terminal-green"
                  : "text-terminal-dim hover:text-terminal-text",
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {sidebarTab === "meta" && (
            <>
              {/* Status */}
              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  status
                </label>
                <div className="flex items-center gap-2">
                  {article.status === "draft" && <span className="dot-draft" />}
                  {article.status === "published" && (
                    <span className="dot-online" />
                  )}
                  {article.status === "archived" && (
                    <span className="dot-private" />
                  )}
                  <span className="font-mono text-xs text-terminal-text">
                    {article.status}
                  </span>
                </div>
              </div>

              {/* Visibility */}
              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  visibility
                </label>
                <div className="flex gap-2">
                  {(["public", "private"] as ArticleVisibility[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => updateField("visibility", v)}
                      className={cn(
                        "flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 border transition-colors flex-1 justify-center",
                        article.visibility === v
                          ? v === "private"
                            ? "border-terminal-amber text-terminal-amber bg-terminal-amber/10"
                            : "border-terminal-green text-terminal-green bg-terminal-green/10"
                          : "border-terminal-border text-terminal-dim hover:text-terminal-text",
                      )}
                    >
                      {v === "private" ? (
                        <Lock size={10} />
                      ) : (
                        <Globe size={10} />
                      )}
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  category
                </label>
                <select
                  value={article.category}
                  onChange={(e) =>
                    updateField("category", e.target.value as ArticleCategory)
                  }
                  className="input-cmd text-xs py-1.5"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  tags
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {(article.tags ?? []).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => removeTag(tag)}
                      className="tag-muted hover:tag-red flex items-center gap-1 cursor-pointer"
                    >
                      #{tag} ×
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTag()}
                    placeholder="add tag..."
                    className="input-cmd text-xs py-1 flex-1"
                  />
                  <button
                    onClick={addTag}
                    className="btn-secondary text-xs px-2 py-1"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Cover image */}
              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  cover image url
                </label>
                <input
                  type="text"
                  value={article.coverImage ?? ""}
                  onChange={(e) => updateField("coverImage", e.target.value)}
                  placeholder="https://..."
                  className="input-cmd text-xs py-1.5"
                />
                {article.coverImage && (
                  <img
                    src={article.coverImage}
                    alt=""
                    className="mt-2 w-full h-24 object-cover border border-terminal-border opacity-70"
                  />
                )}
              </div>
            </>
          )}

          {sidebarTab === "settings" && (
            <>
              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  blocks summary
                </label>
                <div className="space-y-1">
                  {(article.blocks ?? []).map((b, i) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-2 py-1 border-b border-terminal-border"
                    >
                      <span className="font-mono text-xs text-terminal-dim w-4">
                        {i + 1}
                      </span>
                      <span className="font-mono text-xs text-terminal-text flex-1 truncate">
                        {b.type}
                      </span>
                      {b.isLocked && (
                        <Lock
                          size={10}
                          className="text-terminal-amber flex-shrink-0"
                        />
                      )}
                    </div>
                  ))}
                  {(article.blocks ?? []).length === 0 && (
                    <p className="font-mono text-xs text-terminal-dim">
                      no blocks yet_
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  locked blocks
                </label>
                <div className="font-mono text-xs">
                  <span className="text-terminal-amber">
                    {(article.blocks ?? []).filter((b) => b.isLocked).length}
                  </span>
                  <span className="text-terminal-dim">
                    {" "}
                    / {(article.blocks ?? []).length} blocks locked
                  </span>
                </div>
              </div>

              <div>
                <label className="font-mono text-xs text-terminal-dim block mb-2">
                  danger zone
                </label>
                <button className="btn-danger text-xs px-3 py-1.5 w-full">
                  delete article
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
