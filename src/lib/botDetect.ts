// Who is a robot? Used by middleware.ts (server side, every page request) to count crawlers and AI agents,
// and by the visitor tracker (browser side) so robots are never counted as people.
//
// kind:
//   ai      — AI crawlers and AI assistants fetching pages (ChatGPT, Claude, Perplexity, Gemini …)
//   search  — search engines (Google, Bing …)
//   social  — link previews (WhatsApp, Facebook, X …)
//   seo     — SEO / marketing crawlers (Ahrefs, Semrush …)
//   tool    — scripts, monitors, headless browsers, speed tests
//   other   — anything else that says it is a bot
export type BotKind = 'ai' | 'search' | 'social' | 'seo' | 'tool' | 'other';
export interface BotInfo { name: string; kind: BotKind }

// Order matters: the first match wins (specific names before generic ones).
const RULES: [RegExp, string, BotKind][] = [
  // AI crawlers and assistants
  [/OAI-SearchBot/i, 'ChatGPT Search', 'ai'],
  [/ChatGPT-User/i, 'ChatGPT (user request)', 'ai'],
  [/GPTBot/i, 'OpenAI GPTBot', 'ai'],
  [/Claude-User/i, 'Claude (user request)', 'ai'],
  [/Claude-SearchBot/i, 'Claude Search', 'ai'],
  [/ClaudeBot|anthropic-ai/i, 'Anthropic ClaudeBot', 'ai'],
  [/Perplexity-User/i, 'Perplexity (user request)', 'ai'],
  [/PerplexityBot/i, 'PerplexityBot', 'ai'],
  [/Google-CloudVertexBot|Gemini/i, 'Google Gemini', 'ai'],
  [/MistralAI-User/i, 'Mistral (user request)', 'ai'],
  [/DuckAssistBot/i, 'DuckDuckGo AI', 'ai'],
  [/meta-externalagent|meta-externalfetcher|FacebookBot/i, 'Meta AI', 'ai'],
  [/Bytespider/i, 'ByteDance Bytespider', 'ai'],
  [/CCBot/i, 'Common Crawl', 'ai'],
  [/Amazonbot/i, 'Amazonbot', 'ai'],
  [/Applebot-Extended/i, 'Apple AI', 'ai'],
  [/cohere-ai|cohere-training/i, 'Cohere', 'ai'],
  [/YouBot/i, 'You.com', 'ai'],
  [/Diffbot/i, 'Diffbot', 'ai'],
  [/PhindBot|Timpibot|ImagesiftBot|Kangaroo Bot|omgili|AI2Bot|Ai2Bot|iaskspider|TikTokSpider/i, 'Other AI crawler', 'ai'],
  // Search engines (Google's ad crawlers included)
  [/Mediapartners-Google|AdsBot-Google/i, 'Google AdSense / Ads', 'search'],
  [/Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google|APIs-Google/i, 'Googlebot', 'search'],
  [/bingbot|BingPreview|msnbot/i, 'Bingbot', 'search'],
  [/YandexBot|YandexImages/i, 'Yandex', 'search'],
  [/DuckDuckBot/i, 'DuckDuckGo', 'search'],
  [/Baiduspider/i, 'Baidu', 'search'],
  [/Applebot/i, 'Applebot', 'search'],
  [/Slurp/i, 'Yahoo', 'search'],
  [/PetalBot|SeznamBot|Sogou|Qwantify|MojeekBot/i, 'Other search engine', 'search'],
  // Link previews in chats and social apps
  // Only the preview fetcher itself ("WhatsApp/2.x"); people opening links inside WhatsApp use a normal browser.
  [/^WhatsApp\//i, 'WhatsApp preview', 'social'],
  [/facebookexternalhit|Facebot/i, 'Facebook preview', 'social'],
  [/Twitterbot/i, 'X / Twitter preview', 'social'],
  [/LinkedInBot/i, 'LinkedIn preview', 'social'],
  [/TelegramBot/i, 'Telegram preview', 'social'],
  [/Slackbot|Discordbot|Pinterest|redditbot|SkypeUriPreview|vkShare/i, 'Other link preview', 'social'],
  // SEO tools
  [/AhrefsBot|AhrefsSiteAudit/i, 'Ahrefs', 'seo'],
  [/SemrushBot|SiteAuditBot/i, 'Semrush', 'seo'],
  [/MJ12bot|DotBot|rogerbot|BLEXBot|DataForSeoBot|serpstatbot|Screaming Frog|SEOkicks|Barkrowler/i, 'Other SEO crawler', 'seo'],
  // Scripts, monitors and speed tests
  [/Chrome-Lighthouse|PageSpeed|GTmetrix|Pingdom|UptimeRobot|StatusCake|Site24x7/i, 'Speed test / uptime monitor', 'tool'],
  [/HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium/i, 'Headless browser', 'tool'],
  [/curl\/|Wget|python-requests|python-urllib|aiohttp|Go-http-client|node-fetch|axios\/|undici|okhttp|Java\/|libwww|httpx|Scrapy/i, 'Script / HTTP client', 'tool'],
  // Anything else that calls itself a bot
  // Word-start "bot" only, so phone models such as "CUBOT" are never mistaken for robots.
  [/\bbot\b|\b\w*bot\/\d|crawler|spider|scraper/i, 'Other bot', 'other'],
];

export function classifyBot(userAgent: string | null | undefined): BotInfo | null {
  const ua = (userAgent || '').trim();
  if (!ua) return { name: 'No user agent', kind: 'tool' };
  for (const [re, name, kind] of RULES) if (re.test(ua)) return { name, kind };
  return null;
}
