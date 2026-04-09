/** Shapes returned by https://apologia-db.onrender.com (narrow, explicit). */

export type VideoRow = {
  _id?: string;
  title?: string;
  youtubeUrl?: string;
  thumbnailUrl?: string;
  category?: string;
  description?: string;
  createdAt?: string;
  duration?: string;
};

export type VideosListJson = {
  success?: boolean;
  videos?: VideoRow[];
  totalPage?: number;
};

export type BookRow = {
  workId?: string;
  title?: string;
  authors?: string[];
  coverUrl?: string;
  /** Internet Archive lending id when API sends Open Library–style fields */
  lending_identifier_s?: string;
  lendingIdentifier?: string;
  ia?: string[];
  /** IA item id when known from list (Open Library subject or search) */
  internetArchiveId?: string | null;
  /** false when no IA id — show “no download” badge */
  canDownload?: boolean;
};

export type BooksListJson = {
  success?: boolean;
  books?: BookRow[];
};

/** apologia-db search: GET /api/ebooks/search?q=&page= */
export type BooksSearchJson = {
  success?: boolean;
  page?: number;
  total?: number;
  books?: unknown[];
};
