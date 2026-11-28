import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Call the backend API to complete onboarding
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/v1/onboarding/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.id}`, // This should be the actual JWT token
      },
      body: JSON.stringify({ confirm: true }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Failed to complete onboarding' }));
      return NextResponse.json({ message: error.message }, { status: response.status });
    }

    // Also update the profile in Supabase for immediate effect
    const { error } = await supabase
      .from('profiles')
      .update({
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) {
      console.error('Onboarding complete error:', error);
      return NextResponse.json({ message: 'Failed to complete onboarding' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Onboarding API error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}