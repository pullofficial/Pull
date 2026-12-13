"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const reasons = [
  { label: "Harassment or unwanted contact", value: "harassment" },
  { label: "Suspected underage user", value: "underage_suspected" },
  { label: "Scam or request for money", value: "scam" },
  { label: "Fake profile or impersonation", value: "impersonation" },
  { label: "Non-consensual or inappropriate content", value: "explicit_content" },
  { label: "Other safety concern", value: "other" }
];

export default function SafetyPage() {
  const [userId, setUserId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [reason, setReason] = useState("harassment");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const memberId = params.get("member");
    if (memberId) setTargetId(memberId);
    createClient().auth.getUser().then(({ data }) => setUserId(data.user?.id ?? ""));
  }, []);

  async function submitReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId) { setMessage("Please log in to submit a report."); return; }
    if (!targetId.trim()) { setMessage("Enter the member's profile ID."); return; }
    if (targetId.trim() === userId) { setMessage("You cannot report your own account."); return; }
    setBusy("report"); setMessage("");
    const { error } = await createClient().from("reports").insert({
      reporter_id: userId,
      reported_id: targetId.trim(),
      category: reason,
      details: details.trim()
    });
    setBusy("");
    setMessage(error
      ? error.code === "23503" ? "That member ID was not found. Check the ID and try again." : "We couldn't submit your report. Please sign in and try again."
      : "Your report has been saved. Reports are not actively monitored yet, so contact local emergency services if someone is in immediate danger.");
    if (!error) setDetails("");
  }

  async function blockMember() {
    if (!userId) { setMessage("Please log in to block a member."); return; }
    if (!targetId.trim()) { setMessage("Enter the member's profile ID."); return; }
    if (targetId.trim() === userId) { setMessage("You cannot block your own account."); return; }
    setBusy("block"); setMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("blocks").insert({ blocker_id: userId, blocked_id: targetId.trim() });
    setBusy("");
    setMessage(error
      ? error.code === "23505" ? "You have already blocked this member." : error.code === "23503" ? "That member ID was not found. Check the ID and try again." : "We couldn't block that member. Please try again."
      : "Member blocked. Their profile will be hidden from you and yours from them.");
  }

  return (
    <main className="container" style={{ maxWidth: 820, padding: "34px 0 72px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <a href="/dashboard">← Member space</a><a href="/guidelines">Community guidelines</a>
      </header>
      <section style={{ margin: "24px 0" }}>
        <span className="pill" style={{ color: "#a12b53", fontWeight: 800 }}>MEMBER SAFETY</span>
        <h1 className="serif" style={{ fontSize: "clamp(36px, 7vw, 46px)", color: "#641b3b", marginBottom: 8 }}>Your safety matters.</h1>
        <p className="muted" style={{ lineHeight: 1.8 }}>Report a concern or block a member. Reports are saved, but Pull does not yet have a staffed moderation team. Do not use this form for emergencies.</p>
      </section>
      <section className="feature" style={{ marginBottom: 18 }}>
        <h2 style={{ color: "#641b3b", marginTop: 0 }}>Member to report or block</h2>
        <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Member profile ID
          <input className="field" value={targetId} onChange={(event) => setTargetId(event.target.value)} placeholder="Paste the member's profile ID" />
        </label>
        <p className="muted" style={{ fontSize: 12, lineHeight: 1.6 }}>This field is filled automatically when you choose Report or Block from a member card. Do not enter an email address or password.</p>
      </section>
      <section className="feature" style={{ marginBottom: 18 }}>
        <h2 style={{ color: "#641b3b", marginTop: 0 }}>Report a concern</h2>
        <form onSubmit={submitReport} style={{ display: "grid", gap: 14 }}>
          <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Reason
            <select className="field" value={reason} onChange={(event) => setReason(event.target.value)}>{reasons.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
          </label>
          <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Details (optional)
            <textarea className="field" rows={4} maxLength={2000} value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Describe what happened. Avoid sharing unnecessary sensitive information." />
          </label>
          <button className="btn btn-primary" type="submit" disabled={busy !== ""}>{busy === "report" ? "Submitting…" : "Submit report"}</button>
        </form>
      </section>
      <section className="feature">
        <h2 style={{ color: "#641b3b", marginTop: 0 }}>Block unwanted contact</h2>
        <p className="muted" style={{ lineHeight: 1.7 }}>Blocking hides both profiles from each other in discovery and prevents future interactions supported by Pull.</p>
        <button className="btn btn-dark" type="button" disabled={busy !== ""} onClick={blockMember}>{busy === "block" ? "Blocking…" : "Block this member"}</button>
      </section>
      {message && <p role="status" aria-live="polite" className="feature" style={{ marginTop: 18, overflowWrap: "anywhere" }}>{message}</p>}
      <p className="muted" style={{ fontSize: 12, marginTop: 20 }}>If someone is in immediate danger, contact local emergency services. Pull reports are not an emergency response service.</p>
    </main>
  );
}
