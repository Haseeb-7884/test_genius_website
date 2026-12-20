// Google AdSense publisher ID (public — it is visible in every page's HTML; ads.txt is added back after AdSense approval).
// NEXT_PUBLIC_ADSENSE_PUB_ID in the environment settings can override it, but is no longer required.
export const ADSENSE_PUB_ID = (process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || 'pub-3566995616169441').trim();
