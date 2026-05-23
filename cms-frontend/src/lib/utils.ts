import { formatDistanceToNow, format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import slugifyLib from "slugify";
import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function slugify(text: string): string {
  return slugifyLib(text, { lower: true, strict: true });
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), "dd MMM yyyy", { locale: idLocale });
}

export function formatRelative(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), {
    addSuffix: true,
    locale: idLocale,
  });
}

export function formatDateTime(dateStr: string): string {
  return format(new Date(dateStr), "dd MMM yyyy, HH:mm");
}

export function truncate(text: string, maxLength = 140): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "...";
}

export function estimateReadingTime(blocks: { content: string }[]): number {
  const totalWords = blocks.reduce((acc, b) => {
    const words = b.content
      .replace(/<[^>]+>/g, "")
      .split(/\s+/)
      .filter(Boolean).length;
    return acc + words;
  }, 0);
  return Math.max(1, Math.ceil(totalWords / 200));
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const CATEGORY_LABELS: Record<string, string> = {
  research: "Research",
  documentation: "Documentation",
  portfolio: "Portfolio",
  blog: "Blog",
  note: "Note",
};

export const CATEGORY_COLORS: Record<string, string> = {
  research: "tag-purple",
  documentation: "tag-cyan",
  portfolio: "tag-green",
  blog: "tag-amber",
  note: "tag-muted",
};
