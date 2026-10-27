'use client';

import { useEffect } from 'react';
import { trackContentViewOnce, trackContentEvent } from '../../lib/trackContent';

interface Props {
  kind: 'job' | 'blog';
  id: string;
  categoryId?: string | null;
}

// Mounted once on a job / article page. Logs the view, and (on job pages) every
// click on an element marked data-apply="url|email|phone|whatsapp".
// Renders nothing.
export default function ContentTracker({ kind, id, categoryId }: Props) {
  useEffect(() => {
    trackContentViewOnce(kind === 'job' ? 'job_view' : 'blog_view', id, categoryId);
    if (kind !== 'job') return;
    const onClick = (ev: MouseEvent) => {
      const el = (ev.target as HTMLElement | null)?.closest('[data-apply]') as HTMLElement | null;
      if (!el) return;
      trackContentEvent({ type: 'job_apply', contentId: id, categoryId, channel: el.getAttribute('data-apply') });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [kind, id, categoryId]);
  return null;
}
