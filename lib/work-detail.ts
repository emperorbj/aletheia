/**
 * Normalize apologia-db / Open Library work payloads for the ebook detail screen.
 */

export function unwrapWorkDetailJson(json: unknown): Record<string, unknown> {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return {};
  const o = json as Record<string, unknown>;
  const candidates = [o.data, o.work, o.book, o.ebook, o.result];
  for (const c of candidates) {
    if (c && typeof c === 'object' && !Array.isArray(c)) {
      const rec = c as Record<string, unknown>;
      const nested = rec.work ?? rec.book;
      if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
        return nested as Record<string, unknown>;
      }
      return rec;
    }
  }
  if ('title' in o || 'covers' in o || 'description' in o || 'key' in o || 'type' in o) {
    return o;
  }
  return {};
}

/** Open Library titles are sometimes `{ type: '/type/text', value: '...' }`. */
export function workTitleFromRecord(work: Record<string, unknown>): string {
  const t = work.title;
  if (typeof t === 'string' && t.trim()) return t.trim();
  if (t && typeof t === 'object' && t !== null && 'value' in t) {
    const v = (t as { value?: unknown }).value;
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
}

function formatSubjectPerson(s: string): string {
  const t = s.trim();
  if (t.includes('/')) {
    const idx = t.lastIndexOf('/');
    const tail = t.slice(idx + 1).trim();
    if (tail) return tail.replace(/_/g, ' ');
  }
  return t;
}

export function workAuthorLineFromRecord(work: Record<string, unknown>): string {
  const sp = work.subject_people;
  if (Array.isArray(sp) && sp.length) {
    const first = sp[0];
    if (typeof first === 'string' && first.trim()) return formatSubjectPerson(first);
  }
  const auth = work.authors;
  if (Array.isArray(auth) && auth.length) {
    const a0 = auth[0] as Record<string, unknown> | string;
    if (typeof a0 === 'string' && a0.trim()) return formatSubjectPerson(a0);
    if (a0 && typeof a0 === 'object' && 'name' in a0) {
      const n = (a0 as { name?: string }).name;
      if (typeof n === 'string' && n.trim()) return n.trim();
    }
    if (a0 && typeof a0 === 'object' && 'author' in a0) {
      const inner = (a0 as { author?: { name?: string } }).author;
      if (inner && typeof inner.name === 'string') return inner.name.trim();
    }
  }
  return '';
}

function trimArchiveIdCandidate(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  let s = v.trim();
  if (!s) return null;
  if (s.startsWith('http://') || s.startsWith('https://')) return null;
  const parts = s.split('/').filter(Boolean);
  if (parts.length) s = parts[parts.length - 1]!;
  return s || null;
}

/** OL work/edition keys are not Internet Archive item ids. */
function isOpenLibraryOnlyId(s: string): boolean {
  return /^OL\d+[WAM]$/i.test(s);
}

function firstInternetArchiveFromArray(ia: unknown): string | null {
  if (!Array.isArray(ia) || ia.length === 0) return null;
  return trimArchiveIdCandidate(ia[0]);
}

function internetArchiveFromIdentifiersBlock(ids: unknown): string | null {
  if (!ids || typeof ids !== 'object' || Array.isArray(ids)) return null;
  const o = ids as Record<string, unknown>;
  const ia = o.internet_archive ?? o.internetarchive;
  if (typeof ia === 'string') return trimArchiveIdCandidate(ia);
  if (Array.isArray(ia) && ia.length) return trimArchiveIdCandidate(ia[0]);
  return null;
}

/**
 * Internet Archive item id for download/embed URLs.
 * Matches common docs order: lending_identifier_s, then ia[0], etc.
 */
function identifierFromAvailability(rec: Record<string, unknown>): string | null {
  const av = rec.availability;
  if (!av || typeof av !== 'object' || Array.isArray(av)) return null;
  const id = (av as { identifier?: string }).identifier;
  return typeof id === 'string' && id.trim() ? id.trim() : null;
}

export function internetArchiveIdentifierFromRecord(rec: Record<string, unknown>): string | null {
  const ordered: unknown[] = [
    rec.lending_identifier_s,
    firstInternetArchiveFromArray(rec.ia),
    rec.lending_identifier,
    rec.lendingIdentifier,
    rec.archive_identifier,
    rec.archiveIdentifier,
    identifierFromAvailability(rec),
    internetArchiveFromIdentifiersBlock(rec.identifiers),
  ];

  for (const v of ordered) {
    const s = trimArchiveIdCandidate(v);
    if (s && !isOpenLibraryOnlyId(s)) return s;
  }

  const generic = trimArchiveIdCandidate(rec.identifier);
  if (generic && !isOpenLibraryOnlyId(generic)) return generic;

  return null;
}

export function resolveInternetArchiveIdentifier(
  work: Record<string, unknown>,
  editions: unknown[],
  prefillArchiveId?: string | null
): string | null {
  const fromWork = internetArchiveIdentifierFromRecord(work);
  if (fromWork) return fromWork;
  for (const ed of editions) {
    if (ed && typeof ed === 'object' && !Array.isArray(ed)) {
      const id = internetArchiveIdentifierFromRecord(ed as Record<string, unknown>);
      if (id) return id;
    }
  }
  const pre = typeof prefillArchiveId === 'string' ? prefillArchiveId.trim() : '';
  return pre || null;
}
