/** Direct Internet Archive file URLs (see IA / Open Library lending docs). */

export function internetArchiveDownloadUrls(identifier: string): {
  pdf: string;
  epub: string;
  formatsListUrl: string;
} {
  const id = identifier.trim();
  const enc = encodeURIComponent(id);
  return {
    pdf: `https://archive.org/download/${enc}/${enc}.pdf`,
    epub: `https://archive.org/download/${enc}/${enc}.epub`,
    formatsListUrl: `https://archive.org/download/${enc}`,
  };
}
