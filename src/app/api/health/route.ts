// Health check for Coolify / uptime monitors: answers instantly and touches no database.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
