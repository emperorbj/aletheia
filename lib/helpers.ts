/** Small display transforms the API does not do for you. */

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function firstAbsoluteHttpUrl(...vals: unknown[]): string | null {
  for (const v of vals) {
    if (typeof v === 'string') {
      const t = v.trim();
      if (t.startsWith('https://') || t.startsWith('http://')) return t;
    }
  }
  return null;
}

function openLibraryCoverById(id: unknown): string | null {
  const n = typeof id === 'number' ? id : typeof id === 'string' ? parseInt(id, 10) : NaN;
  if (!Number.isFinite(n)) return null;
  return `https://covers.openlibrary.org/b/id/${n}-L.jpg`;
}

/** Resolves cover from list/detail payloads (Open Library + apologia-db field names). */
export function coverUrlFromWork(work: Record<string, unknown>): string | null {
  const direct = firstAbsoluteHttpUrl(
    work.coverUrl,
    work.cover_url,
    work.thumbnail,
    work.thumbnailUrl,
    work.image,
    work.cover
  );
  if (direct) return direct;

  const fromTopId = openLibraryCoverById(work.coverId ?? work.cover_id);
  if (fromTopId) return fromTopId;

  const covers = work.covers;
  if (Array.isArray(covers) && covers.length > 0) {
    const c0 = covers[0];
    if (typeof c0 === 'number') {
      const u = openLibraryCoverById(c0);
      if (u) return u;
    }
    if (typeof c0 === 'string') {
      const u = openLibraryCoverById(c0);
      if (u) return u;
      const asUrl = firstAbsoluteHttpUrl(c0);
      if (asUrl) return asUrl;
    }
  }

  return null;
}
