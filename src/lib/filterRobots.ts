// Search / sort / category-filter URLs (for example /categories?search=abc) are
// endless near-duplicates of the clean list page. They are kept out of Google's index
// (noindex) while links on them are still followed. The clean URLs and ?page=N stay indexable.
export function filteredRobots(
  sp: Record<string, string | string[] | undefined>,
  keys: string[] = ['search', 'sort', 'category'],
): { index: false; follow: true } | undefined {
  for (const k of keys) {
    const v = sp[k];
    if (Array.isArray(v) ? v.some(Boolean) : v) return { index: false, follow: true };
  }
  return undefined;
}
