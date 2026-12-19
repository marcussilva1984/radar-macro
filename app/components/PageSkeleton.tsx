export function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6" role="status" aria-label="Carregando">
      <div className="h-7 w-48 animate-pulse rounded bg-border" />
      <div className="mt-2 h-3 w-72 max-w-full animate-pulse rounded bg-panel-alt" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-lg border border-border bg-panel" />
        ))}
      </div>
      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-lg border border-border bg-panel" />
        ))}
      </div>
    </div>
  );
}
