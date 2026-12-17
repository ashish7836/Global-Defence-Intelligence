'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { cn } from '@/lib/utils';
import type { ActionState } from '@/app/admin/actions';

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
      {pending ? 'Saving…' : label}
    </button>
  );
}

export function ActionForm({
  action, children, submitLabel = 'Save changes', className,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel?: string;
  className?: string;
}) {
  const [state, formAction] = useFormState<ActionState, FormData>(action, undefined);
  return (
    <form action={formAction} className={cn('space-y-3', className)}>
      {children}
      <div className="flex items-center gap-3 border-t border-line pt-3">
        <Submit label={submitLabel} />
        {state?.error && (
          <p role="alert" className="rounded border border-rose/40 bg-rose/10 px-2 py-1 text-[11px] text-rose">{state.error}</p>
        )}
        {state?.ok && state.message && (
          <p role="status" className="rounded border border-jade/40 bg-jade/10 px-2 py-1 text-[11px] text-jade">{state.message}</p>
        )}
      </div>
    </form>
  );
}

export function FormRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-1 block text-[10px] leading-snug text-muted">{hint}</span>}
    </label>
  );
}
