// Shown instantly while the next page loads (navbar and footer stay put), so a
// click never looks like "nothing happened".
export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-64 rounded-lg bg-gray-200 dark:bg-white/10 mx-auto mb-4" />
      <div className="h-4 w-96 max-w-full rounded bg-gray-200 dark:bg-white/10 mx-auto mb-10" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-[#1e293b] p-5 space-y-3">
            <div className="h-5 w-3/4 rounded bg-gray-200 dark:bg-white/10" />
            <div className="h-3 w-full rounded bg-gray-100 dark:bg-white/5" />
            <div className="h-3 w-5/6 rounded bg-gray-100 dark:bg-white/5" />
            <div className="h-8 w-24 rounded-lg bg-gray-200 dark:bg-white/10 mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
}
