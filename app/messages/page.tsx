"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MatchProfile = {
  id: string;
  display_name: string;
  city: string | null;
  country_code: string | null;
};

type MessageRow = {
  id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at: string;
};

export default function MessagesPage() {
  const [userId, setUserId] = useState("");
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Loading your conversations…");

  const selectedMatch = matches.find((match) => match.id === selectedId);
  const conversation = useMemo(
    () => messages.filter((message) =>
      (message.sender_id === userId && message.recipient_id === selectedId) ||
      (message.sender_id === selectedId && message.recipient_id === userId)
    ),
    [messages, selectedId, userId]
  );

  async function loadMessages(currentUserId: string) {
    const supabase = createClient();
    const { data, error } = await supabase.from("messages")
      .select("id,sender_id,recipient_id,body,created_at")
      .or(`sender_id.eq.${currentUserId},recipient_id.eq.${currentUserId}`)
      .order("created_at", { ascending: true })
      .limit(500);
    if (error) {
      setStatus(error.code === "42P01" || error.code === "PGRST205"
        ? "Private messaging is not set up yet. The messaging database update must be applied."
        : "We couldn't load messages. Please refresh and try again.");
    } else {
      setMessages((data ?? []) as MessageRow[]);
      setStatus(data?.length ? "" : "No messages yet. Choose a mutual match to start a conversation.");
    }
  }

  useEffect(() => {
    let active = true;
    async function initialise() {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError || !user) {
        setStatus("Please log in to view messages.");
        setLoading(false);
        return;
      }
      setUserId(user.id);

      const { data: ownProfile, error: profileError } = await supabase
        .from("profiles").select("age_declared_at").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (profileError || !ownProfile?.age_declared_at) {
        setStatus("Confirm that you are 18 or older in your profile before messaging.");
        setLoading(false);
        return;
      }

      const [{ data: sent, error: sentError }, { data: received, error: receivedError }] = await Promise.all([
        supabase.from("likes").select("target_id").eq("actor_id", user.id),
        supabase.from("likes").select("actor_id").eq("target_id", user.id)
      ]);
      if (!active) return;
      if (sentError || receivedError) {
        setStatus("We couldn't load your matches. Please refresh and try again.");
        setLoading(false);
        return;
      }

      const sentIds = new Set((sent ?? []).map((like) => like.target_id));
      const mutualIds = Array.from(new Set((received ?? []).map((like) => like.actor_id)))
        .filter((id) => sentIds.has(id));
      if (!mutualIds.length) {
        setStatus("You don't have mutual matches yet. Once someone you liked likes you back, they can message you here.");
        setLoading(false);
        return;
      }

      const { data: profiles, error: matchesError } = await supabase
        .from("profiles").select("id,display_name,city,country_code").in("id", mutualIds)
        .order("display_name", { ascending: true });
      if (!active) return;
      if (matchesError) {
        setStatus("Your mutual matches were found, but their profiles could not be loaded.");
        setLoading(false);
        return;
      }
      const availableMatches = (profiles ?? []) as MatchProfile[];
      setMatches(availableMatches);
      if (availableMatches.length) setSelectedId(availableMatches[0].id);
      await loadMessages(user.id);
      if (active) setLoading(false);
    }
    initialise();
    return () => { active = false; };
  }, []);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || !selectedId || !body.trim()) {
      setStatus("Choose a mutual match and write a message first.");
      return;
    }
    setBusy(true);
    setStatus("");
    const { error } = await createClient().from("messages").insert({
      sender_id: userId,
      recipient_id: selectedId,
      body: body.trim()
    });
    setBusy(false);
    if (error) {
      setStatus("Message not sent. Messaging is limited to mutual matches who have declared they are 18 or older and have not blocked each other.");
    } else {
      setBody("");
      setStatus("Message sent.");
      await loadMessages(userId);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 850, padding: "34px 0 72px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <a href="/dashboard">← Member space</a><a href="/matches">Your matches</a>
      </header>
      <section style={{ margin: "24px 0" }}>
        <span className="pill" style={{ color: "#a12b53", fontWeight: 800 }}>PRIVATE MESSAGES</span>
        <h1 className="serif" style={{ fontSize: "clamp(36px, 8vw, 48px)", color: "#641b3b" }}>Start a conversation.</h1>
        <p className="muted" style={{ lineHeight: 1.8 }}>Choose someone you have mutually liked. Only mutual matches can message each other.</p>
      </section>
      <section className="feature">
        <h2 style={{ color: "#641b3b", marginTop: 0 }}>Your conversations</h2>
        {loading ? <p role="status" className="muted">Loading your matches and messages…</p> : matches.length ? (
          <>
            <label style={{ display: "grid", gap: 8, fontWeight: 700 }}>
              Choose a match
              <select className="field" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                {matches.map((match) => <option key={match.id} value={match.id}>{match.display_name}{match.city ? ` · ${match.city}` : ""}</option>)}
              </select>
            </label>
            {selectedMatch && <p className="muted" style={{ fontSize: 13 }}>{[selectedMatch.city, selectedMatch.country_code].filter(Boolean).join(", ")}</p>}
            <div aria-live="polite" style={{ display: "grid", gap: 10, marginTop: 18 }}>
              {conversation.length ? conversation.map((message) => (
                <article key={message.id} style={{ padding: 14, borderRadius: 14, background: message.sender_id === userId ? "#fff0f5" : "#f8f1f5", marginLeft: message.sender_id === userId ? "8%" : 0, marginRight: message.sender_id === userId ? 0 : "8%" }}>
                  <p style={{ margin: "0 0 7px", lineHeight: 1.6, overflowWrap: "anywhere" }}>{message.body}</p>
                  <small className="muted">{message.sender_id === userId ? "You" : selectedMatch?.display_name} · {new Date(message.created_at).toLocaleString()}</small>
                </article>
              )) : <p className="muted">No messages with {selectedMatch?.display_name} yet. Say hello below.</p>}
            </div>
            <form onSubmit={sendMessage} style={{ display: "grid", gap: 12, marginTop: 18 }}>
              <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Your message
                <textarea className="field" rows={4} maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a respectful message…" />
                <span className="muted" style={{ fontSize: 12 }}>{body.length}/2000 characters</span>
              </label>
              <button className="btn btn-primary" disabled={busy || !selectedId || !body.trim()} type="submit">{busy ? "Sending…" : "Send message"}</button>
            </form>
            <button className="btn btn-dark" type="button" onClick={() => loadMessages(userId)} style={{ marginTop: 12 }}>Refresh messages</button>
          </>
        ) : <p className="muted" role="status">{status}</p>}
      </section>
      {status && matches.length > 0 && <p className="feature muted" role="status" aria-live="polite" style={{ marginTop: 16 }}>{status}</p>}
      <p className="muted" style={{ fontSize: 12, marginTop: 18 }}>Never send money, passwords or private account details to someone you meet online. You can report or block members in the Safety Centre.</p>
    </main>
  );
}
