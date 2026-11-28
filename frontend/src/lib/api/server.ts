import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function forwardAuthenticated(path: string, method: 'POST' | 'PATCH', body: unknown) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const base = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const result = await response.json();
  if (!response.ok) return NextResponse.json({ message: result.error?.message }, { status: response.status });
  return NextResponse.json(path === '/users/me' ? { profile: result } : result);
}
