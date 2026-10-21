import Script from 'next/script';

// Google Analytics 4. The ID can be overridden with NEXT_PUBLIC_GA_MEASUREMENT_ID
// on the host; it falls back to the TestGenius property. Loaded after the page
// is interactive so it doesn't slow down first paint. GA4's enhanced
// measurement tracks client-side page navigation automatically.
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-3W3D64N8DP';

export default function GoogleAnalytics() {
  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
