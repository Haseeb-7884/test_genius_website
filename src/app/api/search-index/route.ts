import { NextResponse } from 'next/server';
import { getSearchIndex } from '../../../lib/serverSearchIndex';

export async function GET() {
  const items = await getSearchIndex();
  return NextResponse.json(items, { headers: { 'Cache-Control': 'public, max-age=600' } });
}
