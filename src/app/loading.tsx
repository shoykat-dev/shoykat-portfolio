export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6" role="status" aria-label="Loading page">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-[var(--muted)]" />
      <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-[var(--muted)]" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-56 animate-pulse rounded-2xl bg-[var(--muted)]" />
        ))}
      </div>
    </div>
  );
}
