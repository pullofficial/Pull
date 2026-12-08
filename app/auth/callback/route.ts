import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import type { EmailOtpType } from '@supabase/supabase-js';

const allowedNext = new Set(['/auth/reset-password']);
const allowedOtpTypes = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email',
  'email_change'
]);

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const tokenHash = params.get('token_hash');
  const otpType = params.get('type') as EmailOtpType | null;
  const requestedNext = params.get('next') || '';
  const isRecovery = otpType === 'recovery' || requestedNext === '/auth/reset-password';
  const destination = isRecovery || allowedNext.has(requestedNext)
    ? '/auth/reset-password'
    : '/pending-verification';

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if ((!code && !(tokenHash && otpType && allowedOtpTypes.has(otpType))) || !url || !key) {
    return NextResponse.redirect(new URL('/login?error=confirmation', request.url));
  }

  const response = NextResponse.redirect(new URL(destination, request.url));
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      }
    }
  });

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : await supabase.auth.verifyOtp({ token_hash: tokenHash!, type: otpType! });

  if (error) {
    return NextResponse.redirect(new URL('/login?error=confirmation', request.url));
  }
  return response;
}
