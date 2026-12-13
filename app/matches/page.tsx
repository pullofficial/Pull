"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MatchProfile = {
  id: string;
  display_name: string;
  bio: string;
  city: string | null;
  country_code: string | null;
  intention: string;
};

const intentions: Record<string, string> = {
  casual_dating: "Casual dating",
  meet_people: "Meet new people",
  meaningful_connection: "Meaningful connection"
};

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Checking your connections…");

  useEffect(() => {
    let active = true;
    async function loadMatches() {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError || !user) {
        setMessage("Please sign in to view your matches.");
        setLoading(false);
        return;
      }

      const { data: ownProfile, error: profileError } = await supabase
        .from("profiles").select("age_declared_at").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (profileError || !ownProfile?.age_declared_at) {
        setMessage("Complete your profile and confirm that you are 18 or older to view matches.");
        setLoading(false);
        return;
      }

      const [{ data: sent, error: sentError }, { data: received, error: receivedError }] = await Promise.all([
        supabase.from("likes").select("target_id").eq("actor_id", user.id),
        supabase.from("likes").select("actor_id").eq("target_id", user.id)
      ]);
      if (!active) return;
      if (sentError || receivedError) {
        setMessage("We couldn't load your connections. Please refresh and try again.");
        setLoading(false);
        return;
      }

      const sentIds = new Set((sent ?? []).map((like) => like.target_id));
      const mutualIds = Array.from(new Set((received ?? []).map((like) => like.actor_id)))
        .filter((id) => sentIds.has(id));
      if (!mutualIds.length) {
        setMatches([]);
        setMessage("No mutual connections yet. When someone you liked likes you back, they will appear here.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id,display_name,bio,city,country_code,intention")
        .in("id", mutualIds);
      if (!active) return;
      if (error) {
        setMessage("Your mutual likes were found, but we couldn't load those profiles.");
      } else {
        setMatches((data ?? []) as MatchProfile[]);
        setMessage(data?.length ? "" : "A mutual connection is no longer discoverable.");
      }
      setLoading(false);
    }
    loadMatches();
    return () => { active = false; };
  }, []);

  return (
    <main className="container" style={{ maxWidth: 900, padding: "34px 0 72px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <a href="/dashboard">← Member space</a>
        <nav style={{ display: "flex", gap: 14, flexWrap: "wrap" }}><a href="/discover">Discover</a><a href="/profile">Profile</a></nav>
      </header>
      <section style={{ margin: "24px 0" }}>
        <span className="pill" style={{ color: "#a12b53", fontWeight: 800 }}>YOUR CONNECTIONS</span>
        <h1 className="serif" style={{ fontSize: "clamp(36px, 8vw, 48px)", color: "#641b3b", lineHeight: 1.12, marginBottom: 10 }}>Mutual connections.</h1>
        <p className="muted" style={{ lineHeight: 1.8 }}>A connection appears when you both choose to like each other.</p>
      </section>
      {loading ? <section className="feature" role="status">{message}</section> : matches.length ? (
        <section aria-label="Your mutual connections" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 18 }}>
          {matches.map((match) => (
            <article className="feature" key={match.id}>
              <div className="hero-bg" style={{ borderRadius: 16, padding: 18 }}>
                <div aria-hidden="true" style={{ fontSize: 30 }}>💗</div>
                <h2 className="serif" style={{ color: "#641b3b", fontSize: 27, margin: "8px 0" }}>{match.display_name}</h2>
                <p className="muted">{[match.city, match.country_code].filter(Boolean).join(", ")}</p>
                <span className="pill">{intentions[match.intention] ?? "Meet new people"}</span>
                <p style={{ lineHeight: 1.65, overflowWrap: "anywhere" }}>{match.bio}</p>
                <a href={`/safety?member=${encodeURIComponent(match.id)}`} style={{ display: "inline-block", marginTop: 10, fontSize: 13, fontWeight: 700 }}>Report or block this member</a>
              </div>
            </article>
          ))}
        </section>
      ) : <section className="feature" role="status" style={{ padding: 24 }}>
        <div aria-hidden="true" style={{ fontSize: 38 }}>💞</div>
        <h2 className="serif" style={{ color: "#641b3b" }}>Your connections will appear here</h2>
        <p className="muted" style={{ lineHeight: 1.7 }}>{message}</p>
        <a className="btn btn-primary" href="/discover">Discover members</a>
      </section>}
      <p className="muted" style={{ fontSize: 12, marginTop: 22 }}>Only mutual likes are shown. A member who hides their profile or blocks you may no longer appear.</p>
    </main>
  );
}
