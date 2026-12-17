export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-6 w-56 animate-pulse rounded bg-graphite/70" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="panel h-24 animate-pulse" />
        ))}
      </div>
      <div className="panel h-72 animate-pulse" />
    </div>
  );
}
