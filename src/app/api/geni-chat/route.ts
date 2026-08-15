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
      description:
        "Get the single most recently published blog article AND the single most recently posted job listing on TestGenius right now, each with title, posted date, and a link. Use this whenever a visitor asks what's new, latest, newest, or recently added — for blogs, jobs, or the site in general.",
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_platform_stats',
      description:
        "Get real, current platform-wide numbers that are already shown publicly on the TestGenius homepage: total MCQ questions available, total registered students, certificates issued so far, and the average quiz pass rate. Use this whenever a visitor asks things like 'how many MCQs do you have', 'how many students use this', 'what's your pass rate', or any similar public numbers question — these are public stats, always answer them directly.",
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'list_categories',
      description:
        "Get the COMPLETE, real, current list of every MCQ category and subcategory on TestGenius right now, each subcategory with its live question count. This is the ONLY source of truth for category/subcategory names — never state, confirm, or deny that a category exists from memory. Call this EVERY time a visitor asks about a subject, topic, or category by name (e.g. 'do you have NTS', 'is there a Public Service Commission category', 'what categories do you have', 'give me a category', 'any MCQs on X') and compare their wording against the real list this returns before answering. No parameters needed — it always returns everything, so you can match against any phrasing yourself.",
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'search_jobs',
      description:
        "Search real, currently-published job listings on TestGenius by keyword (matches job title or company name). Use this whenever a visitor asks for jobs about a specific topic, role, or company — never guess or invent a job listing's existence or title.",
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Keyword to search for, e.g. "developer", "NTS", "teaching".' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'search_blogs',
      description:
        "Search real, currently-published blog articles on TestGenius by keyword (matches the article title). Use this whenever a visitor asks if there's an article about a specific topic — never guess or invent an article's existence or title.",
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Keyword to search for, e.g. "CSS exam tips", "NTS".' } },
        required: ['query'],
      },
    },
  },
];

async function getLatestUpdates() {
  const supabase = await createClient();
  const [blogResult, jobResult] = await Promise.all([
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
  ]);

  const blog = blogResult.data;
  const job = jobResult.data;

  return {
    latestBlog: blog
      ? { title: blog.title, postedAt: blog.published_at || blog.created_at, url: `/blog/${blog.slug}` }
      : null,
    latestJob: job
      ? { title: job.title, company: job.company, postedAt: job.published_at || job.created_at, url: `/jobs/${job.slug}` }
      : null,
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
  const statsBySubId = new Map(poolStats.map((s) => [s.subcategoryId, s.totalQuestions]));

  return {
    categories: categoryTree.map((cat) => ({
      name: cat.name,
      subcategories: cat.children.map((sub) => ({
        name: sub.name,
        totalMCQs: statsBySubId.get(sub.id) || 0,
      })),
    })),
  };
}

async function searchJobs(query: string) {
  const safe = sanitizeSearchTerm(query || '');
  if (!safe) return { jobs: [] };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('title, slug, company')
    .eq('is_published', true)
    .or(`title.ilike.%${safe}%,company.ilike.%${safe}%`)
    .limit(5);
  if (error) { console.error('[Geni searchJobs] query failed:', error); return { jobs: [] }; }
  return { jobs: (data || []).map((j) => ({ title: j.title, company: j.company, url: `/jobs/${j.slug}` })) };
}

async function searchBlogs(query: string) {
  const safe = sanitizeSearchTerm(query || '');
  if (!safe) return { articles: [] };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('blogs')
    .select('title, slug')
    .eq('is_published', true)
    .ilike('title', `%${safe}%`)
    .limit(5);
  if (error) { console.error('[Geni searchBlogs] query failed:', error); return { articles: [] }; }
  return { articles: (data || []).map((b) => ({ title: b.title, url: `/blog/${b.slug}` })) };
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

    const groqRes = await callGroq({
      model: MODEL,
      messages: baseMessages,
      tools: GENI_WEBSITE_TOOLS,
      tool_choice: 'auto',
      temperature: 0.4,
      max_tokens: 500,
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

      const followUpRes = await callGroq({
        model: MODEL,
        messages: [...baseMessages, message, ...toolMessages],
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
    }

    const reply: string | undefined = message?.content?.trim();

    return NextResponse.json({ reply: reply || FALLBACK_REPLY });
  } catch (err) {
    console.error('Geni chat request failed:', err);
    return NextResponse.json({ reply: FALLBACK_REPLY });
  }
}
