import { ArrowUpRight } from 'lucide-react';
import { SOCIAL_LINKS, WHATSAPP_CHANNEL_URL } from '../../lib/siteConfig';
import { WhatsAppLogo } from './ContactForm';
import Reveal from './Reveal';

// One "Connect with us" block: WhatsApp, Facebook and Instagram as three matching brand cards.
// Instagram glyph path is from Instagram's official brand asset pack; Facebook "f" is the standard mark.
const IG_PATH = 'M295.42,6c-53.2,2.51-89.53,11-121.29,23.48-32.87,12.81-60.73,30-88.45,57.82S40.89,143,28.17,175.92c-12.31,31.83-20.65,68.19-23,121.42S2.3,367.68,2.56,503.46,3.42,656.26,6,709.6c2.54,53.19,11,89.51,23.48,121.28,12.83,32.87,30,60.72,57.83,88.45S143,964.09,176,976.83c31.8,12.29,68.17,20.67,121.39,23s70.35,2.87,206.09,2.61,152.83-.86,206.16-3.39S799.1,988,830.88,975.58c32.87-12.86,60.74-30,88.45-57.84S964.1,862,976.81,829.06c12.32-31.8,20.69-68.17,23-121.35,2.33-53.37,2.88-70.41,2.62-206.17s-.87-152.78-3.4-206.1-11-89.53-23.47-121.32c-12.85-32.87-30-60.7-57.82-88.45S862,40.87,829.07,28.19c-31.82-12.31-68.17-20.7-121.39-23S637.33,2.3,501.54,2.56,348.75,3.4,295.42,6m5.84,903.88c-48.75-2.12-75.22-10.22-92.86-17-23.36-9-40-19.88-57.58-37.29s-28.38-34.11-37.5-57.42c-6.85-17.64-15.1-44.08-17.38-92.83-2.48-52.69-3-68.51-3.29-202s.22-149.29,2.53-202c2.08-48.71,10.23-75.21,17-92.84,9-23.39,19.84-40,37.29-57.57s34.1-28.39,57.43-37.51c17.62-6.88,44.06-15.06,92.79-17.38,52.73-2.5,68.53-3,202-3.29s149.31.21,202.06,2.53c48.71,2.12,75.22,10.19,92.83,17,23.37,9,40,19.81,57.57,37.29s28.4,34.07,37.52,57.45c6.89,17.57,15.07,44,17.37,92.76,2.51,52.73,3.08,68.54,3.32,202s-.23,149.31-2.54,202c-2.13,48.75-10.21,75.23-17,92.89-9,23.35-19.85,40-37.31,57.56s-34.09,28.38-57.43,37.5c-17.6,6.87-44.07,15.07-92.76,17.39-52.73,2.48-68.53,3-202.05,3.29s-149.27-.25-202-2.53m407.6-674.61a60,60,0,1,0,59.88-60.1,60,60,0,0,0-59.88,60.1M245.77,503c.28,141.8,115.44,256.49,257.21,256.22S759.52,643.8,759.25,502,643.79,245.48,502,245.76,245.5,361.22,245.77,503m90.06-.18a166.67,166.67,0,1,1,167,166.34,166.65,166.65,0,0,1-167-166.34';

function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3z" />
    </svg>
  );
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" className={className} fill="currentColor" aria-hidden="true">
      <path d={IG_PATH} />
    </svg>
  );
}

export default function ConnectSection({ phone, whatsappNumber }: { phone: string; whatsappNumber: string }) {
  const wa = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi TestGenius, I have a question about')}`;
  const cards = [
    { href: wa, name: 'WhatsApp', title: 'Chat with us', text: `${phone} — replies within minutes`, cta: 'Message us', Icon: WhatsAppLogo, grad: 'from-[#25D366] to-[#1DA851]', shadow: 'hover:shadow-emerald-900/25', ctaText: 'text-[#1DA851]' },
    { href: WHATSAPP_CHANNEL_URL, name: 'WhatsApp Channel', title: 'Join our channel', text: 'Job alerts and exam updates, first', cta: 'Join', Icon: WhatsAppLogo, grad: 'from-[#128C7E] to-[#075E54]', shadow: 'hover:shadow-teal-900/25', ctaText: 'text-[#075E54]' },
    { href: SOCIAL_LINKS.facebook, name: 'Facebook', title: 'Follow our page', text: 'Daily MCQs, job alerts and exam tips', cta: 'Follow', Icon: FacebookLogo, grad: 'from-[#1877F2] to-[#0b57c9]', shadow: 'hover:shadow-blue-900/25', ctaText: 'text-[#1877F2]' },
    { href: SOCIAL_LINKS.instagram, name: 'Instagram', title: '@testgenius.pk', text: 'Study tips and updates in your feed', cta: 'Follow', Icon: InstagramLogo, grad: 'from-[#f58529] via-[#dd2a7b] to-[#8134af]', shadow: 'hover:shadow-pink-900/25', ctaText: 'text-[#dd2a7b]' },
  ];
  return (
    <section className="px-4 pb-14 pt-2 sm:pb-16 bg-white dark:bg-[#1e293b]">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-7">
          <span className="inline-block px-3 py-1 rounded-full bg-purple-50 dark:bg-white/10 text-[#7c3aed] dark:text-purple-300 text-xs font-semibold uppercase tracking-wide mb-2">Official TestGenius channels</span>
          <h2 className="text-[5vw] sm:text-3xl font-bold text-[#1e3a5f] dark:text-white">Find TestGenius on social media</h2>
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1.5">Follow @testgenius.pk for daily MCQs, job alerts and exam tips, or chat with our team on WhatsApp.</p>
        </Reveal>
        <Reveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {cards.map(({ href, name, title, text, cta, Icon, grad, shadow, ctaText }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${title}`}
              className={`group relative overflow-hidden flex items-center lg:items-start lg:flex-col gap-4 lg:gap-3 rounded-2xl h-full bg-gradient-to-br ${grad} p-5 sm:p-5 shadow-lg ${shadow} hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer`}>
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
              <div className="relative w-14 h-14 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center flex-shrink-0">
                <Icon className="w-7 h-7 text-white" />
              </div>
              <div className="relative min-w-0 flex-1 lg:w-full">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">{name}</p>
                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">{title}</h3>
                <p className="text-xs sm:text-[13px] text-white/85 leading-snug mt-0.5">{text}</p>
              </div>
              <span className={`relative flex-shrink-0 inline-flex items-center justify-center gap-1 px-3.5 py-2 lg:w-full lg:mt-auto rounded-full bg-white text-xs font-semibold ${ctaText} group-hover:scale-105 transition-transform`}>
                {cta} <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
