// Automatic check for MCQ discussion comments. Runs on the server only (the API route), so a
// visitor can never skip it from the browser.
//
// A comment that fails is NOT rejected: it is saved but kept unpublished, with the reason, so the
// admin can still read it and publish it if the filter was wrong.
//
// Three checks, in this order:
//   1. Abusive language (English and Roman Urdu), including disguised spellings (f*ck, f.u.c.k, fuuuck).
//   2. Meaningless text ("asss", "ddd", "Gg", keyboard mashing, one letter repeated).
//   3. Links (spam).
// Short words are matched as whole words only, so ordinary words ("class", "assume") are never flagged.

export type ModerationResult = { ok: true } | { ok: false; reason: string };

// Matched as WHOLE words (after disguise clean-up).
const BAD_WORDS = new Set([
  'ass', 'asshole', 'bitch', 'bitches', 'bastard', 'dick', 'cock', 'pussy', 'slut', 'whore', 'cunt', 'idiot', 'moron',
  'stupid', 'retard', 'retarded', 'loser', 'dumb', 'dumbass', 'jackass', 'shit', 'crap', 'damn', 'wtf', 'stfu', 'fck', 'fuk',
  'cunt',
  'chutiya', 'chutia', 'chutiye', 'chootiya', 'lund', 'gand', 'gandu', 'gaandu', 'gaand', 'randi', 'harami',
  'haramzada', 'haramzadi', 'haramkhor', 'kutta', 'kutte', 'kutti', 'kanjar', 'kamina', 'kamine', 'kameena', 'bhenchod',
  'behenchod', 'bhosdi', 'bhosdike', 'bhosda', 'madarchod', 'maderchod', 'mc', 'bkl', 'lanat', 'lanti', 'suar', 'sooar',
  'ullu', 'gadha', 'bewakoof', 'bakwas', 'pagal', 'chomu', 'tatti', 'hijra', 'dalla', 'dalal', 'besharam', 'nikamma',
]);
// "mc" is only a word on its own; "ass" and similar short ones are whole-word only. These longer stems are
// matched anywhere inside a word, because they are never part of a normal word.
const BAD_STEMS = ['fuck', 'bitch', 'shit', 'bastard', 'asshole', 'whore', 'chutiy', 'madarchod', 'bhenchod', 'behenchod', 'bhosd', 'haramzad', 'harami'];

const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '*': '', '+': 't' };

// Number/symbol disguises are only undone inside a chunk that also has letters ("f4ck", "$hit"), so a plain
// number such as "455" or "1947" is never turned into a word.
function normalise(text: string): string {
  return text.toLowerCase().split(/(\s+)/).map((chunk) => {
    if (!/[a-z]/.test(chunk)) return chunk;
    return chunk.split('').map((ch) => (ch in LEET ? LEET[ch] : ch)).join('');
  }).join('');
}

/** Words of the comment with disguise removed: "f.u.c.k" -> "fuck", "fuuuuck" -> "fuuck". */
function words(text: string): string[] {
  const n = normalise(text);
  // Letters separated by dots/dashes/spaces/underscores ("f.u.c.k", "b i t c h") are joined back into one word.
  const joined = n.replace(/\b(?:[a-z][\s._\-]+){2,}[a-z]\b/g, (m) => m.replace(/[\s._\-]+/g, ''));
  return joined
    .split(/[^a-z؀-ۿ]+/)
    .filter(Boolean)
    .map((w) => w.replace(/(.)\1{2,}/g, '$1$1')); // "fuuuuck" -> "fuuck"
}

function collapse(w: string): string { return w.replace(/(.)\1+/g, '$1'); } // "fuuck" -> "fuck", "asss" -> "as"

function isAbusive(text: string): boolean {
  for (const w of words(text)) {
    const c = collapse(w);
    if (BAD_WORDS.has(w) || BAD_WORDS.has(c)) return true;
    // Plural / -ing / -er forms of the long stems.
    for (const stem of BAD_STEMS) if (w.includes(stem) || c.includes(stem)) return true;
  }
  return false;
}

const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function isKeyboardMash(w: string): boolean {
  if (w.length < 4) return false;
  for (const row of KEYBOARD_ROWS) {
    for (let i = 0; i + 4 <= row.length; i++) {
      const seq = row.slice(i, i + 4);
      if (w.includes(seq) || w.includes(seq.split('').reverse().join(''))) return true;
    }
  }
  return false;
}

/** True when one word is not a real word. Letters only; non-Latin (Urdu script) words are always accepted. */
// Short everyday words (English and Roman Urdu) that are real even though they are under 3 letters.
const SHORT_REAL = new Set(['a', 'i', 'is', 'it', 'in', 'on', 'of', 'to', 'no', 'so', 'we', 'he', 'me', 'my', 'be', 'by', 'or', 'as', 'at', 'if', 'up', 'do', 'go', 'am', 'us', 'an',
  'ka', 'ki', 'ke', 'ko', 'se', 'ne', 'ya', 'hy', 'ho', 'hi', 'ye', 'wo', 'jo', 'ap', 'ab', 'kr', 'ha', 'na']);

function isGibberishWord(w: string, original: string): boolean {
  if (!/^[a-z]+$/.test(w)) return false;
  if (w.length >= 3 && new Set(w).size === 1) return true;     // ddd
  if (w.length < 3) return !SHORT_REAL.has(w);                  // "gg" is meaningless, "is" is not
  // Acronyms written in capitals (NTS, PPSC, FPSC, MCQ) are real.
  if (original === original.toUpperCase() && w.length <= 4 && !isKeyboardMash(w)) return false;
  if (/(.)\1{3,}/.test(w)) return true;                       // aaaa
  if (new Set(w).size <= 2 && w.length >= 4) return true;     // abab, dddd
  if (isKeyboardMash(w)) return true;                         // asdf, qwer
  if (!/[aeiouy]/.test(w) && w.length >= 5) return true;     // sdfghj
  return false;
}

function isMeaningless(text: string): boolean {
  const originals = text.split(/[^A-Za-z؀-ۿ]+/).filter(Boolean);
  if (originals.length === 0) return true;                       // only digits / symbols
  // The same word over and over ("test test test").
  if (originals.length >= 3 && new Set(originals.map((o) => o.toLowerCase())).size === 1) return true;
  let real = 0;
  let bad = 0;
  for (const o of originals) {
    if (/[؀-ۿ]/.test(o)) { real++; continue; }         // Urdu script
    const w = o.toLowerCase();
    if (isGibberishWord(w, o)) bad++;
    else real++;
  }
  if (real === 0) return true;
  return bad > 0 && bad / (bad + real) >= 0.6;
}

const LINK_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|pk|info|xyz|ru|cn|top|click|link)\b)/i;

/** Checks the comment text and the commenter's name. */
export function moderateComment(comment: string, name = ''): ModerationResult {
  if (isAbusive(comment) || (name && isAbusive(name))) return { ok: false, reason: 'Abusive language' };
  if (LINK_RE.test(comment)) return { ok: false, reason: 'Contains a link' };
  if (isMeaningless(comment)) return { ok: false, reason: 'Meaningless or dummy text' };
  return { ok: true };
}
