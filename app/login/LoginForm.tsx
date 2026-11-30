'use client';

import { FormEvent, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function LoginForm() {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);

  async function signIn(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error) throw error;
      window.location.assign('/pending-verification');
    } catch { setMessage('Sign-in failed. Check your email and password, confirm your email address, and try again.'); }
    finally { setBusy(false); }
  }

  async function recover() {
    if(!email.trim()) { setMessage('Enter your email address first, then choose password recovery.'); return; }
    setBusy(true); setMessage('');
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:`${window.location.origin}/auth/callback?next=/auth/reset-password`});
      if(error) throw error;
      setMessage('If an account exists for that email, a password-recovery link will be sent.');
    } catch { setMessage('We could not start password recovery. Please try again later.'); }
    finally { setBusy(false); }
  }

  return <div style={{display:'grid',gap:14,marginTop:24}}>
    <form onSubmit={signIn} style={{display:'grid',gap:14}}>
      <label style={{display:'grid',gap:7,fontWeight:700,color:'#641b3b'}}>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} style={fieldStyle}/></label>
      <label style={{display:'grid',gap:7,fontWeight:700,color:'#641b3b'}}>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle}/></label>
      <button className="btn btn-primary" disabled={busy} type="submit" style={{border:0,cursor:'pointer'}}>{busy?'Signing in…':'Sign in'}</button>
    </form>
    <button type="button" onClick={recover} disabled={busy} style={{background:'transparent',border:0,color:'#a12b53',textDecoration:'underline',padding:8,cursor:'pointer'}}>Forgot password?</button>
    {message && <p role="status" aria-live="polite" style={{padding:14,borderRadius:12,background:'#fff1f5',color:'#641b3b',lineHeight:1.6}}>{message}</p>}
  </div>;
}
const fieldStyle:React.CSSProperties={width:'100%',padding:'13px 14px',border:'1px solid #e8cbd6',borderRadius:12,background:'#fff',color:'#321b26',fontSize:16};
