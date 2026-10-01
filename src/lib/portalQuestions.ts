import { SupabaseClient } from '@supabase/supabase-js';

// ── Mirrors attachOptions()/attachOptionsAndDedupe() from the React
// portal's src/lib/db.ts ─────────────────────────────────────────────────
// The `options` table's SELECT policy is `TO authenticated` (any real
// Supabase session), which a custom-auth (portal-token) user doesn't have
// either — same root cause as everything else in Phase 4. This runs the
// identical join/dedupe logic server-side via the admin client instead, so
// every /api/portal/* route that returns questions can send back the exact
// same QuestionWithOptions[] shape the portal's UI already expects.

interface QuestionRow {
  id: string;
  quiz_id: string | null;
  question_text: string;
  explanation?: string | null;
  question_order: number;
  category_id?: string | null;
  subcategory_id?: string | null;
  difficulty?: string | null;
  created_by?: string | null;
  created_at: string;
}

interface OptionRow {
  id: string;
  question_id: string;
  option_text: string;
  is_correct: boolean;
}

export interface QuestionWithOptions extends QuestionRow {
  options: OptionRow[];
}

async function attachOptions(
  supabase: SupabaseClient,
  questions: QuestionRow[]
): Promise<QuestionWithOptions[]> {
  if (questions.length === 0) return [];

  const ids = questions.map((q) => q.id);
  const ID_CHUNK = 100;
  const PAGE_SIZE = 1000;
  let allOptions: OptionRow[] = [];

  for (let i = 0; i < ids.length; i += ID_CHUNK) {
    const chunk = ids.slice(i, i + ID_CHUNK);
    let from = 0;
    while (true) {
      const { data: opts, error } = await supabase
        .from('options')
        .select('*')
        .in('question_id', chunk)
        .range(from, from + PAGE_SIZE - 1);
      if (error) {
        console.error('[portalQuestions] error fetching options page:', error);
        break;
      }
      if (!opts || opts.length === 0) break;
      allOptions = allOptions.concat(opts as OptionRow[]);
      from += opts.length;
    }
  }

  const optionsByQuestion = new Map<string, OptionRow[]>();
  for (const opt of allOptions) {
    const list = optionsByQuestion.get(opt.question_id) || [];
    list.push(opt);
    optionsByQuestion.set(opt.question_id, list);
  }

  return questions.map((q) => ({ ...q, options: optionsByQuestion.get(q.id) || [] }));
}

// Kept byte-for-byte identical to DEDUP_STOPWORDS in the portal's
// src/lib/db.ts — this dedup key must match exactly, or a question could
// dedupe differently here than it did when originally uploaded/checked.
const DEDUP_STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'done',
  'what', 'which', 'who', 'whom', 'whose', 'when', 'where', 'why', 'how',
  'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'but', 'if', 'then', 'than',
  'this', 'that', 'these', 'those', 'it', 'its',
  'as', 'with', 'by', 'from', 'so', 'such', 'also',
]);

function normalizeForDedup(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/^\s*\d+[.)]\s*/, '')
    .replace(/[?.,!;:'"()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const tokens = cleaned.split(' ').filter((t) => t && !DEDUP_STOPWORDS.has(t));
  return Array.from(new Set(tokens)).sort().join(' ');
}

export async function attachOptionsAndDedupe(
  supabase: SupabaseClient,
  questions: QuestionRow[]
): Promise<QuestionWithOptions[]> {
  const withOptions = await attachOptions(supabase, questions);

  const seen = new Set<string>();
  const deduped: QuestionWithOptions[] = [];
  for (const q of withOptions) {
    const key = normalizeForDedup(q.question_text);
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(q);
  }
  return deduped;
}
