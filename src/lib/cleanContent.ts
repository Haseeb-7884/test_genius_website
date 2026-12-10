// Safety net for job / article text saved from the portal.
//
// If parts of the portal's own editor page end up inside a post's text (upload boxes, dropdowns,
// buttons, the editor box itself), the public page would show that admin form. This runs on the
// server before the text is shown:
//  1. If a copy of the editor box (an element marked contenteditable) is inside the text, only what
//     was written inside that box is kept: that is the real post text.
//  2. Any form controls still left (inputs, dropdowns, buttons, labels, icons) are removed.
// Normal post text has none of these, so it passes through untouched (fast path).

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const DROP = new Set(['input', 'select', 'option', 'optgroup', 'textarea', 'button', 'label', 'form', 'svg', 'datalist', 'fieldset']);

interface El { tag: string; attrs: string; children: Node[] }
type Node = El | string;

function parse(html: string): El {
  const root: El = { tag: '#root', attrs: '', children: [] };
  const stack: El[] = [root];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+|</g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) {
      const name = m[1].toLowerCase();
      const at = stack.map((e) => e.tag).lastIndexOf(name);
      if (at > 0) stack.length = at; // close it (and anything left open inside it)
      continue;
    }
    if (m[2]) {
      const name = m[2].toLowerCase();
      const attrs = m[3] || '';
      const el: El = { tag: name, attrs, children: [] };
      top.children.push(el);
      if (!VOID.has(name) && !/\/\s*$/.test(attrs)) stack.push(el);
      continue;
    }
    top.children.push(m[0]);
  }
  return root;
}

const serialize = (nodes: Node[]): string =>
  nodes.map((n) => (typeof n === 'string' ? n : VOID.has(n.tag) ? `<${n.tag}${n.attrs}>` : `<${n.tag}${n.attrs}>${serialize(n.children)}</${n.tag}>`)).join('');

const textLength = (n: Node): number => (typeof n === 'string' ? n.trim().length : n.children.reduce((s, c) => s + textLength(c), 0));

function findEditables(n: El, out: El[]): void {
  for (const c of n.children) {
    if (typeof c === 'string') continue;
    if (/\bcontenteditable\b/i.test(c.attrs)) out.push(c);
    else findEditables(c, out);
  }
}

function prune(n: El): void {
  n.children = n.children.filter((c) => typeof c === 'string' || !DROP.has(c.tag));
  for (const c of n.children) if (typeof c !== 'string') {
    c.attrs = c.attrs.replace(/\s(contenteditable|role|tabindex|aria-[\w-]+|data-[\w-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    prune(c);
  }
}

export function cleanEditorLeftovers(html: string): string {
  if (!html || !/<(input|select|textarea|button)\b|contenteditable/i.test(html)) return html;
  try {
    let root = parse(html);
    const editables: El[] = [];
    findEditables(root, editables);
    if (editables.length) {
      const best = editables.reduce((a, b) => (textLength(b) > textLength(a) ? b : a));
      root = parse(serialize(best.children));
    }
    prune(root);
    return serialize(root.children);
  } catch {
    // Never break the page: worst case, just remove the form controls with a simple pass.
    return html.replace(/<(select|textarea|button|label|svg|form)\b[\s\S]*?<\/\1>/gi, '').replace(/<input\b[^>]*>/gi, '');
  }
}

/** True when a saved text contains parts of the editor page (used for warnings / checks). */
export const hasEditorLeftovers = (html?: string | null): boolean => !!html && /<(input|select|textarea|button)\b|contenteditable/i.test(html);
