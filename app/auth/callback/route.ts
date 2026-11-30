import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const allowedNext = new Set(['/auth/reset-password']);

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const requestedNext = request.nextUrl.searchParams.get('next') || '';
  const destination = allowedNext.has(requestedNext) ? requestedNext : '/pending-verification';
  if (!code) return NextResponse.redirect(new URL('/login?error=confirmation', request.url));

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL('/login?error=confirmation', request.url));
  return NextResponse.redirect(new URL(destination, request.url));
}
