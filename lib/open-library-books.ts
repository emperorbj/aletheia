import type { BookRow } from '@/lib/api-types';

const OPEN_LIBRARY_SUBJECT_APOLOGETICS =
  'https://openlibrary.org/subjects/apologetics.json';

export type OpenLibrarySubjectPage = {
  rows: BookRow[];
  offset: number;
  workCount: number;
  hasMore: boolean;
};

function workKeyToWorkId(key: unknown): string {
  if (typeof key !== 'string') return '';
  const parts = key.split('/').filter(Boolean);
  return parts[parts.length - 1] ?? '';
}

/** One entry from `works[]` in subjects apologetics.json */
export function mapOpenLibrarySubjectWork(raw: unknown): BookRow {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { workId: '', title: 'Untitled', canDownload: false, internetArchiveId: null };
  }
  const w = raw as Record<string, unknown>;
  const workId = workKeyToWorkId(w.key);
  const title = typeof w.title === 'string' ? w.title : 'Untitled';
  const authors: string[] = [];
  if (Array.isArray(w.authors)) {
    for (const a of w.authors) {
      if (a && typeof a === 'object' && 'name' in a && typeof (a as { name?: string }).name === 'string') {
        authors.push((a as { name: string }).name);
      }
    }
  }

  let coverUrl: string | undefined;
  if (typeof w.cover_id === 'number' && Number.isFinite(w.cover_id)) {
    coverUrl = `https://covers.openlibrary.org/b/id/${w.cover_id}-L.jpg`;
  }

  const lending =
    typeof w.lending_identifier === 'string' && w.lending_identifier.trim()
      ? w.lending_identifier.trim()
      : null;
  const iaString = typeof w.ia === 'string' && w.ia.trim() ? w.ia.trim() : null;
  const iaFirst =
    Array.isArray(w.ia) && typeof w.ia[0] === 'string' && w.ia[0].trim() ? w.ia[0].trim() : null;

  let availId: string | null = null;
  const av = w.availability;
  if (av && typeof av === 'object' && !Array.isArray(av)) {
    const id = (av as { identifier?: string }).identifier;
    if (typeof id === 'string' && id.trim()) availId = id.trim();
  }

  const internetArchiveId = lending || iaString || iaFirst || availId || null;
  const iaArr =
    typeof w.ia === 'string'
      ? [w.ia]
      : Array.isArray(w.ia)
        ? w.ia.filter((x): x is string => typeof x === 'string')
        : undefined;

  return {
    workId,
    title,
    authors,
    coverUrl,
    lending_identifier_s: lending ?? undefined,
    lendingIdentifier: internetArchiveId ?? undefined,
    ia: iaArr,
    internetArchiveId,
    canDownload: !!internetArchiveId,
  };
}

export async function fetchOpenLibraryApologeticsPage(
  limit: number,
  offset: number
): Promise<OpenLibrarySubjectPage> {
  const url = `${OPEN_LIBRARY_SUBJECT_APOLOGETICS}?limit=${limit}&offset=${offset}`;
  const res = await fetch(url);
  const json = (await res.json()) as {
    works?: unknown[];
    work_count?: number;
  };
  const works = Array.isArray(json.works) ? json.works : [];
  const workCount = typeof json.work_count === 'number' ? json.work_count : 0;
  const rows = works.map(mapOpenLibrarySubjectWork);
  const hasMore = rows.length > 0 && offset + rows.length < workCount;
  return { rows, offset, workCount, hasMore };
}
