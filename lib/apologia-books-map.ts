import type { BookRow } from '@/lib/api-types';

/** Normalizes one book from GET /api/ebooks/search */
export function mapApologiaSearchBook(raw: unknown): BookRow {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { workId: '', title: 'Untitled', canDownload: false, internetArchiveId: null };
  }
  const b = raw as Record<string, unknown>;
  const lending =
    typeof b.lendingIdentifier === 'string' && b.lendingIdentifier.trim()
      ? b.lendingIdentifier.trim()
      : null;
  const workId = typeof b.workId === 'string' ? b.workId : '';
  const title = typeof b.title === 'string' ? b.title : 'Untitled';
  const authors = Array.isArray(b.authors)
    ? b.authors.filter((x): x is string => typeof x === 'string')
    : [];
  const coverUrl = typeof b.coverUrl === 'string' && b.coverUrl.startsWith('http') ? b.coverUrl : undefined;

  return {
    workId,
    title,
    authors,
    coverUrl,
    lendingIdentifier: lending ?? undefined,
    internetArchiveId: lending,
    canDownload: !!lending,
  };
}

export type ApologiaSearchPage = {
  rows: BookRow[];
  page: number;
  total: number;
  hasMore: boolean;
};
