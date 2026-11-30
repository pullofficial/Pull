'use client';

import { FormEvent, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function JoinForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adult, setAdult] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    if (!adult) { setMessage('Please confirm that you are 18 or older.'); return; }
    if (password.length < 10) { setMessage('Use a password with at least 10 characters.'); return; }
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
      });
      if (error) throw error;
      setMessage('If registration is accepted, check your email for a confirmation link. After confirming, you will return to Pull. Account access remains in setup while verification and safety checks are completed.');
      setPassword('');
    } catch {
      setMessage('We could not complete registration. Check your details and try again.');
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit} style={{display:'grid',gap:14,marginTop:24}}>
    <label style={{display:'grid',gap:7,fontWeight:700,color:'#641b3b'}}>Email address
      <input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" style={fieldStyle}/>
    </label>
    <label style={{display:'grid',gap:7,fontWeight:700,color:'#641b3b'}}>Password
      <input type="password" autoComplete="new-password" required minLength={10} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 10 characters" style={fieldStyle}/>
    </label>
    <label style={{display:'flex',gap:10,alignItems:'flex-start',fontSize:14,lineHeight:1.6,color:'#68525d'}}>
      <input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} required style={{marginTop:4}}/>
      I confirm that I am at least 18 years old and agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Notice</a>. I understand this statement is not identity or age verification.
    </label>
    <button className="btn btn-primary" type="submit" disabled={busy} style={{border:0,cursor:busy?'wait':'pointer'}}>{busy?'Creating account…':'Create account'}</button>
    {message && <p role="status" aria-live="polite" style={{padding:14,borderRadius:12,background:'#fff1f5',color:'#641b3b',lineHeight:1.6}}>{message}</p>}
  </form>;
}

const fieldStyle: React.CSSProperties = {width:'100%',padding:'13px 14px',border:'1px solid #e8cbd6',borderRadius:12,background:'#fff',color:'#321b26',fontSize:16};
