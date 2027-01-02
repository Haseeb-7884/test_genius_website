'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ADSENSE_PUB_ID } from '../../lib/adsense';

// One manual AdSense unit (used on the practice pages only; the rest of the site uses Auto ads).
// Rules followed on purpose:
//  - The space is reserved before the ad loads (min-height), so nothing jumps while a student taps.
//  - A small "Advertisement" label, so an ad is never mistaken for a quiz option or a link.
//  - The ad is requested ONCE when the unit appears. Moving to the next question does not reload it
//    (the practice page changes questions without a page load), as AdSense's policy requires.
//  - If Google has no ad to show, the whole block (label + space) collapses (see globals.css).

export const AD_SLOTS = {
  practiceBelowQuiz: '3823906223',
  practiceSubjectsList: '3392807177',
  practiceSidebar: '4370701138',
} as const;

type Props = {
  slot: string;
  /** Space reserved before the ad arrives (px). */
  minHeight: number;
  /** Fixed size (e.g. the 300×250 sidebar box); otherwise the unit is responsive. */
  fixed?: { width: number; height: number };
  className?: string;
  /** Only shown on screens at least this wide (px), e.g. a fixed box that needs room to fit uncropped. */
  minViewport?: number;
};

const noSubscribe = () => () => {};

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

export default function AdSlot({ slot, minHeight, fixed, className = '', minViewport }: Props) {
  const ref = useRef<HTMLModElement>(null);
  // With a minimum screen width, the unit is only added after checking the screen (never cropped or hidden).
  // Server render: false (nothing is sent); in the browser: the real screen width, read once per render.
  const fits = useSyncExternalStore(
    noSubscribe,
    () => !minViewport || window.innerWidth >= minViewport,
    () => !minViewport,
  );

  useEffect(() => {
    if (!fits) return;
    const el = ref.current;
    // Already filled (e.g. React re-ran the effect): never request the same unit twice.
    if (!el || el.getAttribute('data-adsbygoogle-status')) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blockers or a slow script: the reserved space simply stays empty and collapses */
    }
  }, [fits]);

  if (!fits) return null;
  return (
    <aside aria-label="Advertisement" className={`tg-ad ${className}`}>
      <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 text-center mb-1.5 select-none">Advertisement</p>
      <div className="flex justify-center overflow-hidden" style={{ minHeight }}>
        <ins
          ref={ref}
          className="adsbygoogle"
          style={fixed ? { display: 'inline-block', width: fixed.width, height: fixed.height } : { display: 'block', width: '100%' }}
          data-ad-client={`ca-${ADSENSE_PUB_ID}`}
          data-ad-slot={slot}
          {...(fixed ? {} : { 'data-ad-format': 'auto', 'data-full-width-responsive': 'true' })}
        />
      </div>
    </aside>
  );
}
