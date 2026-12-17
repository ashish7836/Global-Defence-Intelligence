'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { LogIn } from 'lucide-react';
import { loginAction, type LoginState } from './actions';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full justify-center disabled:opacity-60">
      <LogIn className="h-3.5 w-3.5" /> {pending ? 'Verifying…' : 'Sign in'}
    </button>
  );
}

export function LoginForm() {
  const [state, formAction] = useFormState<LoginState, FormData>(loginAction, undefined);

  return (
    <form action={formAction} className="mt-5 space-y-3">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="field mt-1" placeholder="analyst@gdi.example" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field mt-1" placeholder="••••••••" />
      </div>
      {state?.error && (
        <p role="alert" className="rounded border border-rose/40 bg-rose/10 px-2.5 py-1.5 text-[11px] text-rose">
          {state.error}
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
