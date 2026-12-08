'use client';

import { FormEvent, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function LoginForm() {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [message,setMessage]=useState('');
  const [messageType,setMessageType]=useState<'error'|'success'>('error');
  const [busy,setBusy]=useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('password') === 'updated') {
      setMessage('Your password has been reset successfully. Sign in with your new password.');
      setMessageType('success');
    } else if (params.get('error') === 'confirmation') {
      setMessage('Your email confirmation link could not be completed. Please request a fresh confirmation email or try signing in again after confirming your address.');
      setMessageType('error');
    }
  }, []);

  async function signIn(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error) {
        const reason = error.message.toLowerCase();
        if (reason.includes('email not confirmed')) throw new Error('Your email address is not confirmed yet. Open the latest confirmation email from Pull, then try again.');
        if (reason.includes('invalid login credentials')) throw new Error('The email or password is incorrect. Check both details and try again.');
        if (reason.includes('too many requests')) throw new Error('Too many attempts. Please wait a few minutes and try again.');
        throw new Error(error.message);
      }
      window.location.assign('/pending-verification');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not connect to the sign-in service. Check your internet connection and try again.');
      setMessageType('error');
    } finally {
      setBusy(false);
    }
  }

  async function recover() {
    if(!email.trim()) { setMessage('Enter your email address first, then choose password recovery.'); setMessageType('error'); return; }
    setBusy(true);
    setMessage('');
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:'https://pull-five.vercel.app/auth/callback?next=/auth/reset-password'});
      if(error) throw error;
      setMessage('If an account is registered with that email, a password-reset link will be sent. Please check your inbox and spam folder.');
      setMessageType('success');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not start password recovery. Please try again later.');
      setMessageType('error');
    } finally {
      setBusy(false);
    }
  }

  return <div style={{display:'grid',gap:14,marginTop:24}}>
    <form onSubmit={signIn} style={{display:'grid',gap:14}}>
      <label style={{display:'grid',gap:7,fontWeight:700,color:'#641b3b'}}>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} style={fieldStyle}/></label>
      <label style={{display:'grid',gap:7,fontWeight:700,color:'#641b3b'}}>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle}/></label>
      <button className="btn btn-primary" disabled={busy} type="submit" style={{border:0,cursor:busy?'wait':'pointer'}}>{busy?'Signing in…':'Sign in'}</button>
    </form>
    <button type="button" onClick={recover} disabled={busy} style={{background:'transparent',border:0,color:'#a12b53',textDecoration:'underline',padding:8,cursor:'pointer'}}>Forgot password?</button>
    {message && <p role="status" aria-live="polite" style={{padding:14,borderRadius:12,border:messageType==='error'?'1px solid #f0b8c7':'1px solid #b7dfc3',background:messageType==='error'?'#fff1f5':'#f0fff4',color:'#641b3b',lineHeight:1.6,overflowWrap:'anywhere'}}>{message}</p>}
  </div>;
}
const fieldStyle:React.CSSProperties={width:'100%',padding:'13px 14px',border:'1px solid #e8cbd6',borderRadius:12,background:'#fff',color:'#321b26',fontSize:16};
