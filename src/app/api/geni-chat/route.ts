import { NextRequest, NextResponse } from 'next/server';
import { GENI_SYSTEM_PROMPT } from '../../../lib/geniPrompt';

// Groq's OpenAI-compatible endpoint — free tier, no billing needed at this
// scale. Swap this out (and the fetch below) if a different provider is
// ever wired up; nothing else in this route is Groq-specific.
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.1-8b-instant';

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

  try {
    const groqRes = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'system', content: GENI_SYSTEM_PROMPT }, ...trimmedHistory],
        temperature: 0.4,
        max_tokens: 500,
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      console.error('Groq API error:', groqRes.status, errText);
      return NextResponse.json(
        { error: 'Geni AI is having trouble responding right now — please try again in a moment.' },
        { status: 502 }
      );
    }

    const data = await groqRes.json();
    const reply: string | undefined = data?.choices?.[0]?.message?.content?.trim();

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
