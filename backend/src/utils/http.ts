export interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface PaginatedEnvelope<T> extends PaginationMeta {
  data: T[];
}

export function toPaginated<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedEnvelope<T> {
  return {
    data,
    total,
    page,
    limit,
    hasMore: page * limit < total,
  };
}
