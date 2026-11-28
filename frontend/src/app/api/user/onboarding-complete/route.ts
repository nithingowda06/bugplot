import { NextResponse } from 'next/server';
import { forwardAuthenticated } from '@/lib/api/server';

export async function POST() {
  try {
    return await forwardAuthenticated('/onboarding/complete', 'POST', { confirm: true });
  } catch {
    return NextResponse.json({ message: 'Onboarding service unavailable' }, { status: 502 });
  }
}
