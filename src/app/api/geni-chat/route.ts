import { NextRequest, NextResponse } from 'next/server';
import { matchIntent } from '../../../lib/geniIntents';

// ── No external AI provider anywhere in this file ──────────────────────────
// This route used to call Groq (an LLM) on every message, with the model
// deciding which "tool" to call and writing the final sentence. It broke
// repeatedly for reasons tied directly to that: free-tier rate limits,
// tool-name leaks into replies, and occasional flat API failures. This
// version answers entirely from this app's own deterministic logic
// (geniIntents.ts) and its own Supabase data — see that file for exactly
// how a message gets matched to an answer. No API key, no third-party rate
// limit, no dependency beyond Supabase, which this app already needs
// regardless. GENI_SYSTEM_PROMPT (geniPrompt.ts) is no longer imported
// here — left in place, unused, rather than deleted, in case it's ever
// needed for reference.
//
// Whatever a visitor asks, they should never see raw system/error language
// ("502", "trouble responding", stack traces, etc.). Kept from the old
// version — still the right behavior even with no LLM involved, since a
// malformed request or a Supabase hiccup can still happen.
const FALLBACK_REPLY =
  "Sorry about that — I didn't quite catch that one. Could you try asking again? And if it keeps happening, our team's happy to help directly at support@testgenius.pk.";

const MAX_MESSAGE_LENGTH = 2000; // guards against one huge message
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 20;                    // messages per IP per window

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// In-memory, per-IP rate limit. Note: on serverless hosting (not the case on our VPS, where the counter persists
// Functions), each function instance has its own memory, so this resets
// whenever a new instance spins up — best-effort deterrent against casual
// abuse, not a hard guarantee under heavy scale. No external cost risk
// anymore either way (nothing here calls a paid API), but it still guards
// against someone hammering the database through this endpoint.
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
  // Most proxies (including Coolify's) set x-forwarded-for as "client, proxy1, proxy2..."
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export async function POST(req: NextRequest) {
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

  // Validate every message before trusting any of it — same checks as
  // before (shape, role, length), unrelated to which backend answers it.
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

  // Function 1 is stateless per-message by design (no conversation history
  // sent to a model to reason over) — it only needs the visitor's latest
  // question. Simpler and more predictable than threading history through
  // a pattern matcher, and easy to revisit later if a future function
  // needs multi-turn context.
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  if (!lastUserMessage || !lastUserMessage.content.trim()) {
    return NextResponse.json({ reply: FALLBACK_REPLY });
  }

  try {
    const reply = await matchIntent(lastUserMessage.content);
    return NextResponse.json({ reply: reply || FALLBACK_REPLY });
  } catch (err) {
    console.error('Geni local chat failed:', err);
    return NextResponse.json({ reply: FALLBACK_REPLY });
  }
}
