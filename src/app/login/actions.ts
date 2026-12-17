'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createSession, verifyCredentials, requestMeta, logAudit, destroySession } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type LoginState = { error?: string } | undefined;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({ email: formData.get('email'), password: formData.get('password') });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid credentials' };
  }

  const meta = await requestMeta();
  const limit = rateLimit(`login:${meta.ip ?? 'local'}`, 8, 60_000);
  if (!limit.ok) return { error: 'Too many attempts. Try again in a minute.' };

  const user = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!user) return { error: 'Those credentials were not recognised.' };

  await createSession(user.id, meta);
  await logAudit({ userId: user.id, action: 'LOGIN', entityType: 'User', entityId: user.id });
  redirect('/admin');
}

export async function logoutAction() {
  await destroySession();
  redirect('/');
}
