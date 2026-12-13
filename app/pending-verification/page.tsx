import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import SignOutButton from './SignOutButton';
import VerificationStatus from './VerificationStatus';

export const dynamic = 'force-dynamic';

export default async function PendingVerificationPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  return <main className="container" style={{maxWidth:680,padding:'clamp(36px,9vw,76px) 0'}}>
    <a href="/">← Back to pull</a>
    <section className="feature" style={{marginTop:24,padding:'clamp(22px,5vw,38px)'}}>
      <span className="pill" style={{color:'#a12b53',fontWeight:800}}>ACCOUNT CREATED · SETUP</span>
      <h1 className="serif" style={{fontSize:'clamp(34px,7vw,46px)',color:'#641b3b',margin:'14px 0 8px'}}>You’re on your way.</h1>
      <p className="muted" style={{lineHeight:1.75}}>You are signed in as <strong>{user.email}</strong>. Your account session is active, but member discovery and interactions are not yet enabled.</p>
      <VerificationStatus email={user.email ?? ""} initiallyVerified={Boolean(user.email_confirmed_at)} />
      <div className="hero-bg" style={{borderRadius:18,padding:18,marginTop:20}}>
        <strong style={{color:'#641b3b'}}>What happens next</strong>
        <ol style={{color:'#68525d',lineHeight:1.9,paddingLeft:22}}>
          <li>{user.email_confirmed_at ? 'Email address confirmed.' : 'Confirm your email address using the status checker above.'}</li>
          <li>Complete an independent adult age-assurance check when this service is configured.</li>
          <li>Complete your profile and review privacy and safety settings before member features are opened.</li>
        </ol>
      </div>
      <p className="muted" style={{fontSize:13,lineHeight:1.6}}>The 18+ declaration during registration is not proof of age. Do not send identity documents by email or through this page.</p>
      <SignOutButton/>
      <p style={{marginTop:18}}><Link href="/safety">Safety centre</Link> · <Link href="/privacy">Privacy notice</Link></p>
    </section>
  </main>;
}
