type SortDirection = "asc" | "desc";

export function pickSortField<T extends readonly string[]>(
  requested: string | undefined,
  allowed: T,
  fallback: T[number],
): T[number] {
  if (!requested) return fallback;
  return (allowed as readonly string[]).includes(requested) ? (requested as T[number]) : fallback;
}

export function pickSortOrder(requested: string | undefined): SortDirection {
  return requested === "asc" ? "asc" : "desc";
}
