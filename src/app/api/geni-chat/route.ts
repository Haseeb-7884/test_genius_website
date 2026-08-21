import { NextRequest, NextResponse } from 'next/server';
import { GENI_SYSTEM_PROMPT } from '../../../lib/geniPrompt';
import { createClient } from '../../../lib/supabase/public';
import { fetchAllCategoriesData, sanitizeSearchTerm } from '../../../lib/data';

// Groq's OpenAI-compatible endpoint — free tier, no billing needed at this
// scale. Swap this out (and the fetch below) if a different provider is
// ever wired up; nothing else in this route is Groq-specific.
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.1-8b-instant';

// Whatever a visitor asks, they should never see raw system/error language
// ("502", "trouble responding", stack traces, etc.) — it looks broken and
// undermines trust in the product on first contact. Every path below that
// can't produce a real answer falls back to this single, calm, in-voice
// line instead — still a normal Geni reply, just a short honest one, with
// the one real human fallback (support email) attached so nobody's ever
// stuck. Kept in one place so the tone stays consistent everywhere it's used.
const FALLBACK_REPLY =
  "Sorry about that — I didn't quite catch that one. Could you try asking again? And if it keeps happening, our team's happy to help directly at support@testgenius.com.";

const TOOL_NAMES = ['get_latest_updates', 'get_platform_stats', 'list_categories', 'search_jobs', 'search_blogs'];

// Belt-and-suspenders for the "Geni told the user to go call
// get_latest_updates herself" bug: the system prompt now explicitly says
// never to mention a tool by name, but a small model can still slip and
// narrate its own process. Rather than trying to surgically patch a
// sentence that references internal plumbing (fragile, unpredictable
// grammar), any literal tool-name leak is treated as a sign the reply
// already went off the rails, and swapped for a clean recovery line —
// distinct from FALLBACK_REPLY so the two failure modes stay
// distinguishable in server logs.
function leaksToolName(reply: string): boolean {
  return TOOL_NAMES.some((name) => reply.includes(name));
}

function scrubToolLeakage(reply: string): string {
  if (!leaksToolName(reply)) return reply;
  console.warn('Geni reply leaked an internal tool name, replacing with a clean recovery line:', reply);
  return "Let's back up a second — could you tell me a bit more about what you're looking for? Or if it's easier, our team's happy to help directly at support@testgenius.com.";
}

// Placed as the LAST message before generation, not just relying on the
// system prompt seen many messages earlier — this is what actually stops
// the leak in practice. By the time this call composes its final reply,
// the model's own prior tool_calls (function.name) and the tool-role
// result message (its `name` field) are both sitting in context with the
// literal tool name in them — e.g. "list_categories" — and a small model
// will sometimes reference that nearby text when explaining its answer,
// no matter what the system prompt said far earlier. Repeating the rule
// right here, closest to where generation actually happens, is what a
// one-time system-prompt instruction alone was proven not to reliably stop
// (see the "NTS"/"Science" category-question reports).
const NO_LEAK_REMINDER = {
  role: 'system' as const,
  content:
    'Answer the visitor now using the information above, as if you already knew it. Do not write the words ' +
    '"list_categories", "search_jobs", "search_blogs", "get_platform_stats", or "get_latest_updates" anywhere ' +
    'in your reply, and do not mention that you used a tool, function, or lookup of any kind.',
};

// ── The only tools this public, logged-out assistant is allowed to call ──
// Deliberately narrow and both read-only: this widget has no session and no
// per-user data, so the only things a static system prompt can never answer
// correctly are "what's new right now" and "what are the real current
// numbers" (MCQ count, student count, etc.) — both change as content gets
// published, and both are already shown publicly elsewhere on the site, so
// there's nothing sensitive in exposing them here too. Everything else Geni
// knows (how quizzes/certificates/job applying work) is genuine static
// product behavior already covered in GENI_SYSTEM_PROMPT, so it doesn't need
// a tool. Both execute server-side in this same request (see below) so the
// client widget stays a plain string-in/string-out chat — no widget changes
// needed, and at most one extra Groq call is spent, only on turns that
// actually need it.
const GENI_WEBSITE_TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: 'get_latest_updates',
      description: "Most recently added blog article, job listing, AND category/subject (title or name, date, link where relevant), all in one call. Use this — never search_jobs or search_blogs — for ANY 'what's new / latest / newest / most recently added/uploaded/posted' question, whether it's about jobs, blogs, categories, or unspecified ('anything new').",
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_platform_stats',
      description: "Real current counts: total MCQs, registered students, certificates issued, average pass rate. Use for any 'how many' / 'what's your pass rate' question — public data, always answer directly.",
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'list_categories',
      description: "The complete, real, live list of every category and subcategory, each with total + easy/medium/hard question counts — the ONLY source of truth for names. Call before naming, confirming, or denying ANY category/subcategory/subject, however the visitor phrases it.",
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'search_jobs',
      description: "Search real published job listings by keyword (title or company). Returns location, type, and salary range too — use those for follow-ups instead of guessing. Call before confirming or denying that a specific job exists.",
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Keyword, e.g. "developer", "NTS".' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'search_blogs',
      description: "Search real published blog articles by keyword (title). Returns an excerpt too — use it to describe what the article covers. Call before confirming or denying that a specific article exists.",
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Keyword, e.g. "exam tips", "NTS".' } },
        required: ['query'],
      },
    },
  },
];

async function getLatestUpdates() {
  const supabase = await createClient();
  const [blogResult, jobResult, categoryResult] = await Promise.all([
    supabase
      .from('blogs')
      .select('title, slug, published_at, created_at')
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('jobs')
      .select('title, slug, company, published_at, created_at')
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    // Categories/subjects don't have their own "published" flag or page —
    // they're structural, not content posts — but they do carry created_at,
    // so "any new category/subject added" is still a real, answerable
    // question instead of one this tool silently couldn't cover (which was
    // pushing the model to explain the gap itself, and that explanation is
    // exactly where the tool-name leak kept coming from).
    supabase
      .from('categories')
      .select('name, parent_id, created_at')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const blog = blogResult.data;
  const job = jobResult.data;
  const category = categoryResult.data;

  let latestCategory: { name: string; parentName: string | null; createdAt: string } | null = null;
  if (category) {
    let parentName: string | null = null;
    if (category.parent_id) {
      const { data: parent } = await supabase
        .from('categories')
        .select('name')
        .eq('id', category.parent_id)
        .maybeSingle();
      parentName = parent?.name || null;
    }
    latestCategory = { name: category.name, parentName, createdAt: category.created_at };
  }

  return {
    latestBlog: blog
      ? { title: blog.title, postedAt: blog.published_at || blog.created_at, url: `/blog/${blog.slug}` }
      : null,
    latestJob: job
      ? { title: job.title, company: job.company, postedAt: job.published_at || job.created_at, url: `/jobs/${job.slug}` }
      : null,
    latestCategory,
  };
}

// Deliberately its own small, lean query set rather than reusing
// fetchHomePageData() (in lib/data.ts) — that function also builds the full
// category tree, per-subcategory MCQ breakdowns, and latest blogs/jobs,
// none of which a stats question needs. Pulling all of that in on every
// single "how many MCQs" question added real latency for no benefit, on a
// serverless function that has a real execution time budget — likely what
// was tipping some of these requests into the fallback reply. This version
// runs 4 lightweight count/aggregate queries instead of 7, including one
// direct queries table (not a heavy per-subcategory group step just to
// re-sum a total in JS).
async function getPlatformStats() {
  const supabase = await createClient();
  const [mcqResult, studentsResult, certificatesResult, attemptsResult] = await Promise.all([
    supabase.from('questions').select('id', { count: 'exact', head: true }),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('certificates').select('id', { count: 'exact', head: true }),
    supabase.from('attempts').select('passed'),
  ]);

  const attempts = attemptsResult.data || [];
  const averagePassRatePercent = attempts.length > 0
    ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
    : 0;

  return {
    totalMcqQuestions: mcqResult.count || 0,
    registeredStudents: studentsResult.count || 0,
    certificatesIssued: certificatesResult.count || 0,
    averagePassRatePercent,
  };
}

// This is the actual fix for Geni confidently naming categories that don't
// exist (e.g. inventing "Public Service Commission" when asked about NTS):
// previously the system prompt just told the model "don't invent category
// names" with no way to check what's real, so it guessed anyway. This
// reuses the exact same query fetchAllCategoriesData() (lib/data.ts) uses
// for the real /categories page — same source of truth, so Geni can never
// drift from what's actually on the site.
async function listCategories() {
  const { categoryTree, poolStats } = await fetchAllCategoriesData();
  // Easy/medium/hard breakdown was already being fetched (poolStats has it)
  // but wasn't being surfaced — "does the Biology set have easy questions"
  // is a completely reasonable follow-up that shouldn't need a tool that
  // doesn't exist.
  const statsBySubId = new Map(poolStats.map((s) => [s.subcategoryId, s]));

  return {
    categories: categoryTree.map((cat) => ({
      name: cat.name,
      subcategories: cat.children.map((sub) => {
        const stats = statsBySubId.get(sub.id);
        return {
          name: sub.name,
          totalMCQs: stats?.totalQuestions || 0,
          easy: stats?.easyCount || 0,
          medium: stats?.mediumCount || 0,
          hard: stats?.hardCount || 0,
        };
      }),
    })),
  };
}

async function searchJobs(query: string) {
  const safe = sanitizeSearchTerm(query || '');
  if (!safe) return { jobs: [] };
  const supabase = await createClient();
  // Returns enough fields to answer the obvious follow-ups (location? paid?
  // what type?) in the SAME reply — without this, a visitor asking "any
  // remote ones?" right after would need a tool call that doesn't exist,
  // landing right back in a fallback/guess. Still no full description or
  // apply-contact details — those stay on the actual job page.
  const { data, error } = await supabase
    .from('jobs')
    .select('title, slug, company, location, job_type, salary_range')
    .eq('is_published', true)
    .or(`title.ilike.%${safe}%,company.ilike.%${safe}%`)
    .limit(5);
  if (error) { console.error('[Geni searchJobs] query failed:', error); return { jobs: [] }; }
  return {
    jobs: (data || []).map((j) => ({
      title: j.title, company: j.company, location: j.location, type: j.job_type,
      salaryRange: j.salary_range, url: `/jobs/${j.slug}`,
    })),
  };
}

async function searchBlogs(query: string) {
  const safe = sanitizeSearchTerm(query || '');
  if (!safe) return { articles: [] };
  const supabase = await createClient();
  // Includes the excerpt so Geni can actually describe what an article
  // covers, not just confirm a title exists — same reasoning as jobs above.
  const { data, error } = await supabase
    .from('blogs')
    .select('title, slug, excerpt')
    .eq('is_published', true)
    .ilike('title', `%${safe}%`)
    .limit(5);
  if (error) { console.error('[Geni searchBlogs] query failed:', error); return { articles: [] }; }
  return { articles: (data || []).map((b) => ({ title: b.title, excerpt: b.excerpt, url: `/blog/${b.slug}` })) };
}

async function runTool(name: string | undefined, args: Record<string, unknown>): Promise<unknown> {
  if (name === 'get_latest_updates') return getLatestUpdates();
  if (name === 'get_platform_stats') return getPlatformStats();
  if (name === 'list_categories') return listCategories();
  if (name === 'search_jobs') return searchJobs(typeof args.query === 'string' ? args.query : '');
  if (name === 'search_blogs') return searchBlogs(typeof args.query === 'string' ? args.query : '');
  return { error: `Unknown tool: ${name}` };
}

const MAX_HISTORY = 12;          // only the last N messages are sent — bounds token usage
const MAX_MESSAGE_LENGTH = 2000; // guards against one huge message blowing up the token count
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 20;                    // messages per IP per window

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// In-memory, per-IP rate limit. Note: on serverless hosting (Netlify
// Functions), each function instance has its own memory, so this resets
// whenever a new instance spins up — it's a best-effort deterrent against
// casual abuse/cost-running, not a hard guarantee under heavy scale. If
// stricter enforcement is ever needed, move this to a shared store
// (e.g. a Supabase table or Redis) keyed the same way.
const rateLimitStore = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateLimitStore.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitStore.set(ip, recent);
  return false;
}

function getClientIp(req: NextRequest): string {
  // Netlify/most proxies set x-forwarded-for as "client, proxy1, proxy2..."
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export async function POST(req: NextRequest) {
  // Server-only env var — never prefixed with NEXT_PUBLIC_, so Next.js
  // never bundles it into any client-side JavaScript. Only reachable from
  // this route handler, which runs on the server.
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error('GROQ_API_KEY is not set');
    return NextResponse.json({ error: 'Geni AI is not configured yet.' }, { status: 500 });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "You're sending messages a bit too quickly — please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: 'No messages provided.' }, { status: 400 });
  }

  const rawMessages = body.messages as unknown[];

  // Validate every message before trusting any of it — reject anything
  // with the wrong shape, an unexpected role, or an unreasonably long body.
  const messages: ChatMessage[] = [];
  for (const m of rawMessages) {
    const candidate = m as Partial<ChatMessage> | null;
    if (
      !candidate ||
      (candidate.role !== 'user' && candidate.role !== 'assistant') ||
      typeof candidate.content !== 'string'
    ) {
      return NextResponse.json({ error: 'Malformed message in request.' }, { status: 400 });
    }
    if (candidate.content.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `That message is too long — please keep messages under ${MAX_MESSAGE_LENGTH} characters.` },
        { status: 400 }
      );
    }
    messages.push({ role: candidate.role, content: candidate.content });
  }

  // Only the most recent messages are forwarded — keeps token usage (and
  // therefore cost and latency) bounded no matter how long the on-screen
  // conversation grows.
  const trimmedHistory = messages.slice(-MAX_HISTORY);

  // Up to two retries on a transient failure (rate limit or a 5xx from
  // Groq) before giving up on a call, with increasing backoff — a single
  // retry doesn't help much against a rate limit that hasn't rolled over
  // yet. This clears most of the flakiness that used to surface as a raw
  // error to the visitor; whatever's still left after that falls through to
  // FALLBACK_REPLY below instead of a technical message.
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const callGroq = async (payload: Record<string, unknown>) => {
    const attempt = () =>
      fetch(GROQ_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(payload),
      });
    let res = await attempt();
    for (const delayMs of [800, 1600]) {
      if (res.ok || (res.status !== 429 && res.status < 500)) break;
      await sleep(delayMs);
      res = await attempt();
    }
    return res;
  };

  try {
    const baseMessages = [{ role: 'system', content: GENI_SYSTEM_PROMPT }, ...trimmedHistory];

    // Higher cap than the final-answer call below: with 5 tools now
    // available, this call sometimes needs room for the model's own
    // reasoning plus a well-formed tool_calls block before it hits a
    // token wall — a truncated tool call here was a likely cause of
    // Geni falling back to FALLBACK_REPLY on perfectly answerable
    // questions (e.g. "is there a Science category").
    const groqRes = await callGroq({
      model: MODEL,
      messages: baseMessages,
      tools: GENI_WEBSITE_TOOLS,
      tool_choice: 'auto',
      temperature: 0.4,
      max_tokens: 800,
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      console.error('Groq API error:', groqRes.status, errText);
      return NextResponse.json({ reply: FALLBACK_REPLY });
    }

    let data = await groqRes.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let message: any = data?.choices?.[0]?.message;

    if (!message) {
      return NextResponse.json({ reply: FALLBACK_REPLY });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const toolCalls: any[] | undefined = message.tool_calls;

    if (Array.isArray(toolCalls) && toolCalls.length > 0) {
      // Execute tools server-side, then hand the real result(s) back to
      // Groq for a short second call that turns them into a natural-
      // language reply — the widget itself never sees a raw tool call, only
      // ever the final { reply } string, so no client changes are needed.
      const toolMessages = await Promise.all(
        toolCalls.map(async (call) => {
          let result: unknown;
          try {
            let args: Record<string, unknown> = {};
            try { args = JSON.parse(call.function?.arguments || '{}'); } catch { /* malformed args -> empty object, tool handles a missing query gracefully */ }
            result = await runTool(call.function?.name, args);
          } catch (err) {
            console.error('Geni tool execution failed:', err);
            result = { error: 'Could not fetch that right now.' };
          }
          // `name` is required alongside tool_call_id, matching the shape
          // the already-working student/admin Geni tool loop uses — Groq's
          // API rejects a follow-up request missing it.
          return { role: 'tool' as const, tool_call_id: call.id, name: call.function?.name, content: JSON.stringify(result) };
        })
      );

      const finalAnswerMessages = [...baseMessages, message, ...toolMessages, NO_LEAK_REMINDER];

      const followUpRes = await callGroq({
        model: MODEL,
        messages: finalAnswerMessages,
        temperature: 0.4,
        max_tokens: 500,
      });

      if (!followUpRes.ok) {
        const errText = await followUpRes.text();
        console.error('Groq API error (follow-up):', followUpRes.status, errText);
        return NextResponse.json({ reply: FALLBACK_REPLY });
      }

      data = await followUpRes.json();
      message = data?.choices?.[0]?.message;

      // A leak here is usually a one-off slip, not a guaranteed repeat —
      // a real answer beats the generic "let's back up" recovery line
      // every time it's reachable, so this is worth one retry before
      // giving up on an actual answer. Same messages, same reminder;
      // temperature 0.4 means the re-sample isn't just asking the exact
      // same question and expecting a different result by luck alone.
      const firstAttempt: string | undefined = message?.content?.trim();
      if (firstAttempt && leaksToolName(firstAttempt)) {
        console.warn('Geni reply leaked a tool name, retrying once before falling back:', firstAttempt);
        const retryRes = await callGroq({
          model: MODEL,
          messages: finalAnswerMessages,
          temperature: 0.4,
          max_tokens: 500,
        });
        if (retryRes.ok) {
          const retryData = await retryRes.json();
          const retryMessage = retryData?.choices?.[0]?.message;
          if (retryMessage?.content?.trim()) message = retryMessage;
        }
      }
    }

    const reply: string | undefined = message?.content?.trim();

    return NextResponse.json({ reply: reply ? scrubToolLeakage(reply) : FALLBACK_REPLY });
  } catch (err) {
    console.error('Geni chat request failed:', err);
    return NextResponse.json({ reply: FALLBACK_REPLY });
  }
}
