import Link from 'next/link';
import { Megaphone } from 'lucide-react';

// Thin banner above the navbar. Text and optional link are set in the portal
// (Admin → Site Settings → Announcement). Empty text = nothing is shown.
export default function AnnouncementBar({ text, link }: { text: string; link: string }) {
  if (!text) return null;
  const inner = (
    <span className="inline-flex items-center justify-center gap-2">
      <Megaphone className="w-4 h-4 flex-shrink-0" /> <span>{text}</span>
    </span>
  );
  const cls = 'block w-full bg-gradient-to-r from-[#1e3a5f] to-[#7c3aed] text-white text-center text-sm font-medium px-4 py-2';
  if (!link) return <div className={cls}>{inner}</div>;
  const external = /^https?:\/\//i.test(link);
  return external
    ? <a href={link} target="_blank" rel="noopener noreferrer" className={`${cls} hover:opacity-95`}>{inner}</a>
    : <Link prefetch={false} href={link} className={`${cls} hover:opacity-95`}>{inner}</Link>;
}
