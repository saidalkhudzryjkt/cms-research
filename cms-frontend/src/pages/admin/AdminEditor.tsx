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
  Bold,
  Italic,
  List as ListIcon,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Underline,
  Highlighter,
} from "lucide-react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import UnderlineExtension from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import { articleApi } from "@/lib/api";
import { useEditorStore } from "@/stores/editorStore";
import { ArticleBlocksEditor } from "@/components/editor/ArticleBlocksEditor";
import { slugify } from "@/lib/utils";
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
        readingTime: 1,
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
      }
      return articleApi.update(id!, article);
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

  const excerptEditor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Link.configure({ openOnClick: false }),
      UnderlineExtension,
      Highlight,
      Placeholder.configure({
        placeholder: "Short description of this article...",
      }),
    ],
    content: article?.excerpt || "",
    editorProps: {
      attributes: {
        class: "tiptap-editor focus:outline-none min-h-[100px] text-sm",
      },
    },
    onUpdate: ({ editor }) => {
      updateField("excerpt", editor.getHTML());
    },
  });

  const handleExcerptLink = () => {
    if (!excerptEditor) return;
    const url = window.prompt(
      "Enter link URL",
      excerptEditor.getAttributes("link").href || "https://",
    );
    if (url === null) return;
    if (!url.trim()) {
      excerptEditor.chain().focus().unsetLink().run();
      return;
    }
    excerptEditor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url, target: "_blank" })
      .run();
  };

  useEffect(() => {
    if (!excerptEditor) return;
    const content = article?.excerpt || "";
    if (content !== excerptEditor.getHTML()) {
      excerptEditor.commands.setContent(content);
    }
  }, [article?.excerpt, excerptEditor]);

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

  const renderPreview = () => {
    if (!article) return null;
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="font-mono text-xs text-terminal-dim uppercase tracking-[0.25em]">
            preview
          </div>
          <h1 className="text-4xl font-bold text-terminal-text">
            {article.title || "Untitled article"}
          </h1>
          <div
            className="prose max-w-none text-terminal-text"
            dangerouslySetInnerHTML={{
              __html:
                article.excerpt ||
                '<p class="text-terminal-dim">No excerpt yet...</p>',
            }}
          />
        </div>
        <div className="space-y-4">
          {(article.blocks ?? []).map((block) => (
            <section
              key={block.id}
              className={cn(
                "rounded-sm border px-4 py-3",
                block.isLocked
                  ? "border-terminal-amber bg-terminal-amber/5"
                  : "border-terminal-border bg-terminal-bg",
              )}
            >
              <div className="font-mono text-[11px] text-terminal-dim uppercase mb-2">
                {block.type === "locked" ? "locked block" : block.type}
              </div>
              <div
                dangerouslySetInnerHTML={{
                  __html:
                    block.content ||
                    '<p class="text-terminal-dim">No content yet.</p>',
                }}
              />
              {block.isLocked && block.lockLabel && (
                <div className="mt-3 rounded-sm bg-terminal-amber/10 p-2 text-terminal-amber text-[11px]">
                  {block.lockLabel}
                </div>
              )}
            </section>
          ))}
          {(article.blocks ?? []).length === 0 && (
            <p className="font-mono text-xs text-terminal-dim">
              no blocks yet_
            </p>
          )}
        </div>
      </div>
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
          {previewMode ? (
            renderPreview()
          ) : (
            <>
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
                <span className="font-mono text-xs text-terminal-dim">
                  slug:
                </span>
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
                <div className="rounded-sm border border-terminal-border overflow-hidden">
                  <div className="flex items-center gap-1 border-b border-terminal-border bg-terminal-bg px-2 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor?.chain().focus().toggleBold().run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("bold")
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Bold"
                    >
                      <Bold size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor?.chain().focus().toggleItalic().run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("italic")
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Italic"
                    >
                      <Italic size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor?.chain().focus().toggleUnderline().run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("underline")
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Underline"
                    >
                      <Underline size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor?.chain().focus().toggleHighlight().run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("highlight")
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Highlight"
                    >
                      <Highlighter size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor?.chain().focus().toggleBulletList().run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("bulletList")
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Bullet List"
                    >
                      <ListIcon size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor?.chain().focus().toggleOrderedList().run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("orderedList")
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Numbered List"
                    >
                      <ListOrdered size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor
                          ?.chain()
                          .focus()
                          .toggleHeading({ level: 1 })
                          .run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("heading", { level: 1 })
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Heading 1"
                    >
                      <Heading1 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor
                          ?.chain()
                          .focus()
                          .toggleHeading({ level: 2 })
                          .run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("heading", { level: 2 })
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Heading 2"
                    >
                      <Heading2 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        excerptEditor
                          ?.chain()
                          .focus()
                          .toggleHeading({ level: 3 })
                          .run()
                      }
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("heading", { level: 3 })
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Heading 3"
                    >
                      <Heading3 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={handleExcerptLink}
                      className={cn(
                        "p-1 transition-colors",
                        excerptEditor?.isActive("link")
                          ? "text-terminal-green bg-terminal-green/10"
                          : "text-terminal-dim hover:text-terminal-text",
                      )}
                      title="Link"
                    >
                      <LinkIcon size={13} />
                    </button>
                  </div>
                  <div className="min-h-[90px] p-3">
                    {excerptEditor ? (
                      <EditorContent editor={excerptEditor} />
                    ) : (
                      <textarea
                        placeholder="Short description of this article..."
                        value={article.excerpt ?? ""}
                        onChange={(e) => updateField("excerpt", e.target.value)}
                        rows={3}
                        className="input-cmd text-sm resize-none"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Blocks editor */}
              <div>
                <div className="font-mono text-xs text-terminal-dim mb-3">
                  // body_blocks
                </div>
                <ArticleBlocksEditor />
              </div>
            </>
          )}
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
