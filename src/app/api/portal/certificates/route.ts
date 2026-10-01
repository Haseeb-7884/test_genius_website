import { NextRequest } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/admin';
import { corsJson, corsPreflight } from '../../../../lib/auth/cors';
import { requirePortalUser, isPortalAuthError } from '../../../../lib/auth/portalUser';

// ── Phase 4: mirrors fetchCertificatesByUser() / createCertificate() ─────
// createCertificate() in db.ts also fires a "Certificate earned!"
// self-notification (notificationsDb.ts's createNotification) — replicated
// here via the same admin client so that side effect isn't silently lost
// for custom-auth users.
export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  const url = new URL(req.url);
  const quizId = url.searchParams.get('quizId');

  const supabase = createAdminClient();

  if (quizId) {
    // Mirrors fetchCertificateByUserAndQuiz()
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('user_id', auth.sub)
      .eq('quiz_id', quizId)
      .maybeSingle();
    if (error) {
      console.error('[portal/certificates GET by quiz] failed:', error);
      return corsJson(req, { error: 'Could not load certificate.' }, { status: 500 });
    }
    return corsJson(req, { certificate: data });
  }

  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('user_id', auth.sub)
    .order('issued_at', { ascending: false });
  if (error) {
    console.error('[portal/certificates GET] failed:', error);
    return corsJson(req, { error: 'Could not load certificates.' }, { status: 500 });
  }
  return corsJson(req, { certificates: data || [] });
}

interface CreateCertificateBody {
  quiz_id?: unknown;
  attempt_id?: unknown;
  certificate_number?: unknown;
  template_id?: unknown;
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalUser(req);
  if (isPortalAuthError(auth)) return auth;

  let body: CreateCertificateBody;
  try {
    body = await req.json();
  } catch {
    return corsJson(req, { error: 'Invalid request body.' }, { status: 400 });
  }
  if (
    typeof body.quiz_id !== 'string' ||
    typeof body.attempt_id !== 'string' ||
    typeof body.certificate_number !== 'string'
  ) {
    return corsJson(req, { error: 'quiz_id, attempt_id and certificate_number are required.' }, { status: 400 });
  }

  const supabase = createAdminClient();

  // Ownership check on the attempt this certificate is being issued for —
  // mirrors the intent of certificates_insert's WITH CHECK, extended to
  // also make sure the attempt being certified is actually this student's.
  const { data: attempt } = await supabase
    .from('attempts')
    .select('user_id')
    .eq('id', body.attempt_id)
    .maybeSingle();
  if (!attempt || attempt.user_id !== auth.sub) {
    return corsJson(req, { error: 'Attempt not found.' }, { status: 404 });
  }

  const { data, error } = await supabase
    .from('certificates')
    .insert({
      user_id: auth.sub, // forced
      quiz_id: body.quiz_id,
      attempt_id: body.attempt_id,
      certificate_number: body.certificate_number,
      template_id: typeof body.template_id === 'string' ? body.template_id : null,
    })
    .select()
    .single();

  if (error || !data) {
    console.error('[portal/certificates POST] failed:', error);
    return corsJson(req, { error: 'Could not create certificate.' }, { status: 500 });
  }

  const { error: notifyError } = await supabase.from('notifications').insert({
    user_id: auth.sub,
    type: 'certificate_earned',
    title: 'Certificate earned! 🎉',
    body: 'You passed a quiz and your certificate is ready to download.',
    link: '/dashboard/certificates',
  });
  if (notifyError) {
    // Non-fatal — the certificate itself was created successfully; a
    // missing notification isn't worth failing the whole request over.
    console.error('[portal/certificates POST] notification insert failed:', notifyError);
  }

  return corsJson(req, { certificate: data });
}
