/** Affiché immédiatement pendant la lecture de la boîte (pas d'écran figé). */
export default function Loading() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Chargement des messages">
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-8 w-20 animate-pulse rounded-full bg-slate-200" />)}
      </div>
      <div className="h-10 animate-pulse rounded-lg bg-slate-200" />
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="space-y-2 px-4 py-3">
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
          </li>
        ))}
      </ul>
    </div>
  );
}
