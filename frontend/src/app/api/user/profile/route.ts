import { NextRequest, NextResponse } from 'next/server';
import { forwardAuthenticated } from '@/lib/api/server';

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => undefined);
  if (!body) return NextResponse.json({ message: 'Invalid profile payload' }, { status: 400 });
  try {
    return await forwardAuthenticated('/users/me', 'PATCH', body);
  } catch {
    return NextResponse.json({ message: 'Profile service unavailable' }, { status: 502 });
  }
}
