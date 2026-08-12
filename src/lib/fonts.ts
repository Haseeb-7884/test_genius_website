import { Playfair_Display } from 'next/font/google';

// Single shared instance — every homepage section's serif heading imports
// this same object. next/font/google de-dupes and subsets the font at
// build time; calling Playfair_Display() separately in each component
// would work but re-declare the same font loader repeatedly for no
// reason, so it's centralized here instead. Used across Hero and every
// major section heading below it (LatestMCQs, HowItWorks, LatestArticles,
// LatestJobs, WhyTestGenius, GeniPromo) to match the Figma design, which
// uses this serif face consistently for every section title — not just
// the hero.
export const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
});
