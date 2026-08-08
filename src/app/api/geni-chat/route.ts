import { NextRequest, NextResponse } from 'next/server';
import { GENI_SYSTEM_PROMPT } from '../../../lib/geniPrompt';
import { createClient } from '../../../lib/supabase/public';

// Groq's OpenAI-compatible endpoint — free tier, no billing needed at this
// scale. Swap this out (and the fetch below) if a different provider is
// ever wired up; nothing else in this route is Groq-specific.
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.1-8b-instant';

// ── The one tool this public, logged-out assistant is allowed to call ────
// Deliberately narrow: this widget has no session and no per-user data, so
// there's exactly one class of question a static system prompt can never
// answer correctly — "what's new here right now" — since the real answer
// changes every time content is published. This tool covers exactly that.
// Everything else Geni knows (how quizzes/certificates/job applying work)
// is genuine static product behavior already covered in GENI_SYSTEM_PROMPT,
// so it doesn't need a tool. Kept to one tool, executed server-side in this
// same request (see below) so the client widget stays a plain string-in/
// string-out chat — no widget changes needed, and at most one extra Groq
// call is spent, only on the turns that actually need it.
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

  const callGroq = (payload: Record<string, unknown>) =>
    fetch(GROQ_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(payload),
    });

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
      return NextResponse.json(
        { error: 'Geni AI is having trouble responding right now — please try again in a moment.' },
        { status: 502 }
      );
    }

    let data = await groqRes.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let message: any = data?.choices?.[0]?.message;

    if (!message) {
      return NextResponse.json(
        { error: 'Geni AI could not generate a response — please try again.' },
        { status: 502 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const toolCalls: any[] | undefined = message.tool_calls;

    if (Array.isArray(toolCalls) && toolCalls.length > 0) {
      // Execute the (one) tool server-side, then hand the real result back
      // to Groq for a short second call that turns it into a natural-
      // language reply — the widget itself never sees a raw tool call, only
      // ever the final { reply } string, so no client changes are needed.
      const toolMessages = await Promise.all(
        toolCalls.map(async (call) => {
          let result: unknown;
          try {
            result =
              call.function?.name === 'get_latest_updates'
                ? await getLatestUpdates()
                : { error: `Unknown tool: ${call.function?.name}` };
          } catch (err) {
            console.error('Geni tool execution failed:', err);
            result = { error: 'Could not fetch that right now.' };
          }
          // `name` is required alongside tool_call_id — the same shape the
          // already-working student/admin Geni tool loop uses. Without it
          // Groq's API rejects the follow-up request outright, which is
          // exactly what was happening here (every tool-triggering question
          // failed with a generic 502, since the request never got a reply).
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
        return NextResponse.json(
          { error: 'Geni AI is having trouble responding right now — please try again in a moment.' },
          { status: 502 }
        );
      }

      data = await followUpRes.json();
      message = data?.choices?.[0]?.message;
    }

    const reply: string | undefined = message?.content?.trim();

    if (!reply) {
      return NextResponse.json(
        { error: 'Geni AI could not generate a response — please try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error('Geni chat request failed:', err);
    return NextResponse.json(
      { error: 'Something went wrong reaching Geni AI — please try again.' },
      { status: 500 }
    );
  }
}
