"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MemberProfile = {
  id: string;
  display_name: string;
  bio: string;
  city: string | null;
  country_code: string | null;
  intention: string;
  interests: string[];
};

const intentionLabels: Record<string, string> = {
  casual_dating: "Casual dating",
  meet_people: "Meet new people",
  meaningful_connection: "Meaningful connection"
};

const countryNames: Record<string, string> = {
  US: "United States", GB: "United Kingdom", CA: "Canada", NG: "Nigeria",
  DE: "Germany", FR: "France", PT: "Portugal", ES: "Spain",
  NL: "Netherlands", AU: "Australia", ZA: "South Africa"
};

export default function DiscoverPage() {
  const [profiles, setProfiles] = useState<MemberProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Sign in to check your discovery access.");
  const [enabled, setEnabled] = useState(false);
  const [liked, setLiked] = useState<string[]>([]);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError || !user) {
        setStatus("Please sign in to use member discovery.");
        setLoading(false);
        return;
      }
      if (!user.email_confirmed_at) {
        setStatus("Please confirm your email address before using discovery.");
        setLoading(false);
        return;
      }

      const { data: ownProfile, error: profileError } = await supabase
        .from("profiles")
        .select("age_declared_at,visibility")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;
      if (profileError || !ownProfile) {
        setStatus("Complete and save your profile first. If you have already done so, the profiles database setup may need to be applied.");
        setLoading(false);
        return;
      }
      if (!ownProfile.age_declared_at) {
        setStatus("Please confirm that you are 18 or older in your profile before using discovery.");
        setLoading(false);
        return;
      }
      if (ownProfile.visibility !== "discoverable") {
        setStatus("Your profile is currently hidden. Turn on profile visibility in your profile settings to appear in discovery.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id,display_name,bio,city,country_code,intention,interests")
        .neq("id", user.id)
        .eq("visibility", "discoverable")
        .not("age_declared_at", "is", null)
        .order("updated_at", { ascending: false })
        .limit(30);
      if (!active) return;
      if (error) {
        setStatus("We couldn't load member profiles. Please try again later.");
      } else {
        setProfiles((data ?? []) as MemberProfile[]);
        setEnabled(true);
        setStatus(data?.length ? "" : "There are no discoverable member profiles yet. Check back soon.");
      }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  async function likeProfile(targetId: string) {
    setBusyId(targetId);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setStatus("Please sign in again to continue.");
      setBusyId("");
      return;
    }
    const { error } = await supabase.from("likes").insert({ actor_id: user.id, target_id: targetId });
    if (error) {
      setStatus(error.code === "23505" ? "You've already liked this profile." : "Like could not be saved. Please check your 18+ declaration and try again.");
    } else {
      setLiked((current) => [...current, targetId]);
    }
    setBusyId("");
  }

  return (
    <main className="container" style={{ padding: "30px 0 70px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 30 }}>
        <a href="/" aria-label="Pull home" style={{ fontSize: 27, fontWeight: 900, color: "#641b3b" }}>pull<span style={{ color: "#f43f70" }}>👙</span></a>
        <nav aria-label="Main navigation" style={{ display: "flex", gap: 16, flexWrap: "wrap", fontWeight: 700, fontSize: 14 }}><a href="/dashboard">Member space</a><a href="/profile">Profile</a><a href="/safety">Safety</a><a href="/login">Log in</a></nav>
      </header>

      <section style={{ marginBottom: 24 }}>
        <span className="pill" style={{ color: "#a12b53", fontWeight: 800 }}>MEMBER DISCOVERY</span>
        <h1 className="serif" style={{ fontSize: "clamp(34px, 7vw, 48px)", color: "#4a1830", margin: "16px 0 8px" }}>Find your kind of connection.</h1>
        <p className="muted" style={{ lineHeight: 1.7 }}>Discover members who have chosen to make their profiles visible. Only adults who confirm they are 18 or older may use discovery.</p>
      </section>

      {loading ? <section className="feature" role="status">Checking your discovery access…</section> : enabled ? (
        profiles.length ? <section aria-label="Member profiles" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 18 }}>
          {profiles.map((profile) => (
            <article key={profile.id} className="feature" style={{ padding: 18 }}>
              <div style={{ minHeight: 100, borderRadius: 16, background: "linear-gradient(145deg,#f6a8bd,#8b365e)", display: "flex", alignItems: "end", padding: 16, color: "white" }}>
                <h2 className="serif" style={{ fontSize: 30, margin: 0 }}>{profile.display_name}</h2>
              </div>
              <p className="muted">{[profile.city, profile.country_code ? countryNames[profile.country_code] ?? profile.country_code : ""].filter(Boolean).join(", ")}</p>
              <span className="pill">{intentionLabels[profile.intention] ?? "Meet new people"}</span>
              <p style={{ lineHeight: 1.6, color: "#68525d", overflowWrap: "anywhere" }}>{profile.bio}</p>
              <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>{(profile.interests ?? []).map((interest) => <span key={interest} className="pill" style={{ fontSize: 11 }}>{interest}</span>)}</div>
              <button type="button" className="btn btn-primary" disabled={busyId === profile.id || liked.includes(profile.id)} onClick={() => likeProfile(profile.id)} style={{ width: "100%", marginTop: 16 }}>{liked.includes(profile.id) ? "♥ Liked" : busyId === profile.id ? "Saving…" : "♡ Like"}</button>
              <a href={`/safety?member=${encodeURIComponent(profile.id)}`} style={{ display: "inline-block", marginTop: 12, fontSize: 13, fontWeight: 700 }}>Report or block this member</a>
            </article>
          ))}
        </section> : <section className="feature" role="status" style={{ padding: 24 }}>{status}</section>
      ) : <section className="feature" role="status" style={{ padding: 24, maxWidth: 680 }}>
        <h2 className="serif" style={{ color: "#641b3b" }}>Your discovery access</h2>
        <p className="muted" style={{ lineHeight: 1.7 }}>{status}</p>
        <a className="btn btn-primary" href="/profile" style={{ display: "inline-flex", marginTop: 10 }}>Complete my profile</a>
      </section>}

      <p className="muted" style={{ fontSize: 12, marginTop: 24 }}>Member details are protected by Supabase row-level security. Profiles hidden by their owners and accounts blocked by either member are not shown. Members are responsible for confirming they are 18 or older.</p>
    </main>
  );
}
