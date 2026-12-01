export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Chargement du message">
      <div className="h-4 w-16 animate-pulse rounded bg-slate-200" />
      <div className="space-y-3 rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-6">
        <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-40 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}
