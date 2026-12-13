'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function VerificationStatus({ email, initiallyVerified }: { email: string; initiallyVerified: boolean }) {
  const [verified, setVerified] = useState(initiallyVerified);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function checkStatus() {
    setBusy(true); setMessage('');
    try {
      const { data: { user }, error } = await createClient().auth.getUser();
      if (error) throw error;
      const result = Boolean(user?.email_confirmed_at);
      setVerified(result);
      setMessage(result ? 'Your email is verified.' : 'Email verification is still pending.');
    } catch { setMessage('We could not check your status. Please sign in again and retry.'); }
    finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true); setMessage('');
    try {
      const { error } = await createClient().auth.resend({ type: 'signup', email });
      if (error) throw error;
      setMessage('A confirmation message has been requested. Check your inbox and spam folder. Please wait before requesting another.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'We could not request a confirmation message. Try again later.'); }
    finally { setBusy(false); }
  }
  return <div style={{display:'grid',gap:12,marginTop:20}}>
    <div style={{padding:16,borderRadius:14,background:verified?'#effaf2':'#fff1f5',border:verified?'1px solid #b7dfc3':'1px solid #f0b8c7',color:'#641b3b'}}><strong>{verified ? '✓ Email verified' : 'Email verification pending'}</strong><p style={{margin:'7px 0 0',lineHeight:1.6}}>{verified ? 'Your email address is confirmed.' : 'Pull has not yet received confirmation that you own this email address.'}</p></div>
    <button type='button' className='btn btn-primary' disabled={busy} onClick={checkStatus} style={{border:0,cursor:busy?'wait':'pointer'}}>{busy?'Checking…':'Check verification status'}</button>
    {!verified && <button type='button' disabled={busy} onClick={resend} style={{background:'transparent',border:0,color:'#a12b53',textDecoration:'underline',padding:8,cursor:busy?'wait':'pointer'}}>Request a new confirmation email</button>}
    {message && <p role='status' aria-live='polite' style={{padding:12,borderRadius:12,background:'#f8edf2',color:'#641b3b',lineHeight:1.6,overflowWrap:'anywhere'}}>{message}</p>}
  </div>;
}
