'use client';

import { FormEvent,useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password,setPassword]=useState('');
  const [confirm,setConfirm]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(password.length<8){setMessage('Use at least 8 characters.');return;}
    if(password!==confirm){setMessage('The passwords do not match.');return;}
    setBusy(true);setMessage('');
    try {
      const supabase=createClient();
      const {data:{user},error:sessionError}=await supabase.auth.getUser();
      if(sessionError || !user) throw new Error('This password-reset link is invalid or has expired. Request a new reset link from the login page.');
      const {error}=await supabase.auth.updateUser({password});
      if(error) throw error;
      await supabase.auth.signOut();
      router.replace('/login?password=updated');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not update your password. Request a new reset link and try again.');
    } finally {setBusy(false);}
  }
  return <main className="container" style={{maxWidth:560,padding:'clamp(36px,9vw,76px) 0'}}>
    <a href="/">← Back to pull</a>
    <section className="feature" style={{marginTop:24,padding:'clamp(22px,5vw,36px)'}}>
      <h1 className="serif" style={{fontSize:40,color:'#641b3b'}}>Choose a new password</h1>
      <p className="muted" style={{lineHeight:1.6}}>Enter a new password with at least 8 characters. After it is saved, you will return to sign in.</p>
      <form onSubmit={submit} style={{display:'grid',gap:14,marginTop:20}}>
        <label style={{display:'grid',gap:7,color:'#641b3b',fontWeight:700}}>New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle}/></label>
        <label style={{display:'grid',gap:7,color:'#641b3b',fontWeight:700}}>Confirm new password<input type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} style={fieldStyle}/></label>
        <button className="btn btn-primary" disabled={busy} type="submit" style={{border:0,cursor:'pointer'}}>{busy?'Updating…':'Update password'}</button>
      </form>
      {message&&<p role="alert" style={{marginTop:16,padding:14,borderRadius:12,background:'#fff1f5',color:'#641b3b',lineHeight:1.6}}>{message}</p>}
      <p style={{marginTop:18}}><a href="/login">Return to sign in</a></p>
    </section>
  </main>;
}
const fieldStyle:React.CSSProperties={width:'100%',padding:'13px 14px',border:'1px solid #e8cbd6',borderRadius:12,background:'#fff',color:'#321b26',fontSize:16};
