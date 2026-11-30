'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function SignOutButton() {
  const [busy,setBusy]=useState(false);
  async function signOut() {
    setBusy(true);
    const supabase=createClient();
    await supabase.auth.signOut();
    window.location.assign('/login');
  }
  return <button className="btn btn-dark" type="button" onClick={signOut} disabled={busy} style={{border:0,cursor:'pointer',marginTop:12}}>{busy?'Signing out…':'Sign out'}</button>;
}
