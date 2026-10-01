import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../lib/auth/portalUser';

// ── Phase 4: mirrors updateUser() as used by Profile.tsx ─────────────────
// The old "users_update" RLS policy (auth.uid() = id OR staff) plus the
// trg_prevent_self_privilege_escalation trigger together guaranteed a
// student could edit their OWN row but never touch role/is_suspended, even
// on their own row. With RLS bypassed via the service-role client, both of
// those protections have to be re-implemented here: the row to update is
// ALWAYS auth.sub (never a client-supplied id), and any attempt to change a
// privileged column is silently dropped from the update rather than
// applied — same effective behavior as the trigger, just enforced here
// instead of in Postgres.
const ALLOWED_FIELDS = [
  'name', 'phone', 'location', 'bio', 'date_of_birth',
  'occupation', 'education', 'website', 'avatar_url',
  // The legacy plaintext `password` column Profile.tsx's "Password" tab
  // writes to — unrelated to real authentication under either auth system
  // (see the comment in Profile.tsx), kept here only for UI parity with
  // the old Supabase-Auth flow, which had exactly the same quirk.
  'password',
] as const;

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function PATCH(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  for (const field of ALLOWED_FIELDS) {
    if (field in body) updates[field] = body[field];
  }
  if (Object.keys(updates).length === 0) {
    return corsJson(req, { error: 'No valid fields to update.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', auth.sub) // forced — a custom-auth user can only ever update their own row
    .select('id, name, email, role, is_suspended, created_at, phone, location, bio, date_of_birth, occupation, education, website, avatar_url')
    .single();

  if (error || !data) {
    console.error('[portal/profile PATCH] failed:', error);
    return corsJson(req, { error: 'Could not update profile.' }, { status: 500 });
  }
  return corsJson(req, { user: data });
}
