import { NextRequest, NextResponse } from 'next/server';
import dbHealth from '../../../../lib/cron/dbHealth';
import dailyDigest from '../../../../lib/cron/dailyDigest';

// Daily jobs, started by the server's own scheduler (Coolify "Scheduled Tasks"),
// not by visitors. Every call must carry the CRON_SECRET, otherwise it is refused.
// Schedules (server time = UTC):  db-health 04:00   daily-digest 13:00
export const dynamic = 'force-dynamic';

const JOBS: Record<string, () => Promise<Response | void>> = {
  'db-health': dbHealth,
  'daily-digest': dailyDigest,
};

export async function GET(req: NextRequest, ctx: { params: Promise<{ job: string }> }) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('x-cron-secret') !== secret) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { job } = await ctx.params;
  const run = JOBS[job];
  if (!run) return NextResponse.json({ error: 'Unknown job' }, { status: 404 });
  const out = await run();
  return out instanceof Response ? out : NextResponse.json({ ok: true });
}
