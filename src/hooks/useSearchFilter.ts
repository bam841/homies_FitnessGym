import { useState, useMemo } from 'react';

export interface UseSearchFilterResult<T> {
  readonly query: string;
  readonly setQuery: (value: string) => void;
  readonly filtered: readonly T[];
}

export function useSearchFilter<T>(
  items: readonly T[],
  getSearchableText: (item: T) => string
): UseSearchFilterResult<T> {
  const [query, setQuery] = useState<string>('');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return items;
    }
    return items.filter((item) => getSearchableText(item).toLowerCase().includes(normalized));
  }, [items, query, getSearchableText]);

  return {
    query,
    setQuery,
    filtered,
  };
}
