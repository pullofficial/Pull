"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MessageRow = {
  id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at: string;
};

export default function MessagesPage() {
  const [userId, setUserId] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [body, setBody] = useState("");
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Loading your messages…");

  async function loadMessages(currentUserId?: string) {
    const supabase = createClient();
    const id = currentUserId || userId;
    if (!id) return;
    const { data, error } = await supabase.from("messages")
      .select("id,sender_id,recipient_id,body,created_at")
      .or(`sender_id.eq.${id},recipient_id.eq.${id}`)
      .order("created_at", { ascending: true })
      .limit(200);
    if (error) setStatus("Messages are not available yet. The private messaging database update may need to be applied.");
    else {
      setMessages((data ?? []) as MessageRow[]);
      setStatus(data?.length ? "" : "No messages yet. You can message members after you become mutual matches.");
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    createClient().auth.getUser().then(async ({ data, error }) => {
      if (!active) return;
      if (error || !data.user) {
        setStatus("Please log in to view messages.");
        setLoading(false);
        return;
      }
      setUserId(data.user.id);
      await loadMessages(data.user.id);
    });
    return () => { active = false; };
  }, []);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || !recipientId.trim() || !body.trim()) {
      setStatus("Enter the matched member's profile ID and a message.");
      return;
    }
    setBusy(true); setStatus("");
    const { error } = await createClient().from("messages").insert({
      sender_id: userId,
      recipient_id: recipientId.trim(),
      body: body.trim()
    });
    setBusy(false);
    if (error) {
      setStatus(error.code === "42P01" || error.code === "PGRST205"
        ? "Private messaging is not set up yet. Apply the latest Pull database migration first."
        : "Message not sent. Messaging is available only between mutual matches who have declared they are 18 or older and have not blocked each other.");
    } else {
      setBody("");
      setStatus("Message sent.");
      await loadMessages();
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
        <p className="muted" style={{ lineHeight: 1.8 }}>Messages are limited to mutual matches. Share the conversation respectfully and never send money or private account details.</p>
      </section>
      <section className="feature" style={{ marginBottom: 18 }}>
        <h2 style={{ color: "#641b3b", marginTop: 0 }}>Your inbox</h2>
        {loading ? <p role="status" className="muted">{status}</p> : messages.length ? (
          <div style={{ display: "grid", gap: 10 }}>
            {messages.map((message) => (
              <article key={message.id} style={{ padding: 14, borderRadius: 14, background: message.sender_id === userId ? "#fff0f5" : "#f8f1f5", marginLeft: message.sender_id === userId ? "8%" : 0, marginRight: message.sender_id === userId ? 0 : "8%" }}>
                <p style={{ margin: "0 0 7px", lineHeight: 1.6, overflowWrap: "anywhere" }}>{message.body}</p>
                <small className="muted">{message.sender_id === userId ? "You" : "Member"} · {new Date(message.created_at).toLocaleString()}</small>
                <p className="muted" style={{ fontSize: 11, margin: "5px 0 0", overflowWrap: "anywhere" }}>Conversation member ID: {message.sender_id === userId ? message.recipient_id : message.sender_id}</p>
              </article>
            ))}
          </div>
        ) : <p className="muted" role="status">{status}</p>}
        <button className="btn btn-dark" type="button" onClick={() => loadMessages()} style={{ marginTop: 14 }}>Refresh inbox</button>
      </section>
      <section className="feature">
        <h2 style={{ color: "#641b3b", marginTop: 0 }}>Send a message</h2>
        <form onSubmit={sendMessage} style={{ display: "grid", gap: 12 }}>
          <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Matched member's profile ID
            <input className="field" value={recipientId} onChange={(event) => setRecipientId(event.target.value)} placeholder="Paste the member's profile ID" />
          </label>
          <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Message
            <textarea className="field" rows={4} maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a respectful message…" />
          </label>
          <button className="btn btn-primary" disabled={busy || !userId} type="submit">{busy ? "Sending…" : "Send message"}</button>
        </form>
      </section>
      {status && <p className="feature muted" role="status" aria-live="polite" style={{ marginTop: 16 }}>{status}</p>}
    </main>
  );
}
