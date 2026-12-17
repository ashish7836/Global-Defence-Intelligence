'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[gdi] render error', error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center py-24 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-rose">Runtime error</p>
      <h1 className="mt-3 text-2xl font-semibold text-white">This view could not be rendered</h1>
      <p className="mt-2 text-sm text-muted">
        The database query or the component failed. The error has been logged; retry the view or return to the dashboard.
      </p>
      <button onClick={reset} className="btn-primary mt-5">Retry</button>
    </div>
  );
}
