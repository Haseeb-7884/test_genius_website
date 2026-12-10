// Author shown on articles and jobs. The founder writes and approves the content, so a post with no
// real author name (empty, or an account placeholder like "Admin") is shown as his. A real name typed
// in the editor's "Author byline" field always wins.
export const DEFAULT_AUTHOR = 'Muhammad Adnan';

const GENERIC = new Set(['', 'admin', 'administrator', 'testgenius', 'testgenius team', 'team', 'editor']);

export function bylineName(name?: string | null): string {
  const n = (name || '').trim();
  return GENERIC.has(n.toLowerCase()) ? DEFAULT_AUTHOR : n;
}
