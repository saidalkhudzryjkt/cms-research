import { useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, Trash2, Copy, Check } from "lucide-react";
import { mediaApi } from "@/lib/api";
import { formatBytes, formatRelative } from "@/lib/utils";
import toast from "react-hot-toast";

export function AdminMedia() {
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["media"],
    queryFn: () => mediaApi.list(),
  });

  const media = Array.isArray(data?.data?.data) ? data.data.data : [];

  const uploadMut = useMutation({
    mutationFn: (file: File) => mediaApi.upload(file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["media"] });
      toast.success("File uploaded");
    },
    onError: () => toast.error("Upload failed"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => mediaApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["media"] });
      toast.success("Deleted");
    },
  });

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((f) => uploadMut.mutate(f));
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-5">
        <p className="font-mono text-xs text-terminal-green mb-0.5">
          // media_library
        </p>
        <h1 className="font-display text-xl font-bold text-terminal-text">
          Media
        </h1>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed p-8 text-center cursor-pointer mb-6 transition-colors ${
          dragging
            ? "border-terminal-green bg-terminal-green/5"
            : "border-terminal-border hover:border-terminal-green/50"
        }`}
      >
        <Upload size={20} className="mx-auto mb-2 text-terminal-dim" />
        <p className="font-mono text-xs text-terminal-dim">
          drag & drop files or{" "}
          <span className="text-terminal-green">click to browse</span>
        </p>
        <p className="font-mono text-xs text-terminal-dim/50 mt-1">
          PNG, JPG, GIF, WebP, SVG, PDF
        </p>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*,.pdf"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* Uploading indicator */}
      {uploadMut.isPending && (
        <div className="font-mono text-xs text-terminal-amber animate-pulse mb-4">
          uploading...
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="aspect-square bg-terminal-muted animate-pulse"
            />
          ))}
        </div>
      ) : media.length === 0 ? (
        <div className="panel p-12 text-center">
          <p className="font-mono text-xs text-terminal-dim">no media files_</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {media.map((file) => (
            <div
              key={file.id}
              className="group relative panel aspect-square overflow-hidden"
            >
              {file.mimeType.startsWith("image/") ? (
                <img
                  src={file.url}
                  alt={file.alt ?? file.filename}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-terminal-muted">
                  <span className="font-mono text-xs text-terminal-dim">
                    PDF
                  </span>
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-terminal-bg/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                <p className="font-mono text-xs text-terminal-text text-center truncate w-full">
                  {file.filename}
                </p>
                <p className="font-mono text-xs text-terminal-dim">
                  {formatBytes(file.size)}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyUrl(file.url)}
                    className="p-1.5 border border-terminal-border hover:border-terminal-cyan text-terminal-dim hover:text-terminal-cyan transition-colors"
                    title="Copy URL"
                  >
                    {copied === file.url ? (
                      <Check size={12} className="text-terminal-green" />
                    ) : (
                      <Copy size={12} />
                    )}
                  </button>
                  <button
                    onClick={() => deleteMut.mutate(file.id)}
                    className="p-1.5 border border-terminal-border hover:border-terminal-red text-terminal-dim hover:text-terminal-red transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
