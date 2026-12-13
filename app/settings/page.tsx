"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LocationDetail = "country" | "city" | "none";

export default function SettingsPage() {
  const [userId, setUserId] = useState("");
  const [visibility, setVisibility] = useState<"hidden" | "discoverable">("hidden");
  const [location, setLocation] = useState<LocationDetail>("city");
  const [updates, setUpdates] = useState(true);
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) {
        setMessage("Please log in to manage your settings.");
        setLoading(false);
        return;
      }
      setUserId(user.id);
      const [{ data: profile }, { data: preferences, error }] = await Promise.all([
        supabase.from("profiles").select("visibility").eq("id", user.id).maybeSingle(),
        supabase.from("member_preferences").select("location_detail,product_updates,show_online_status").eq("user_id", user.id).maybeSingle()
      ]);
      if (!active) return;
      if (profile) setVisibility(profile.visibility === "discoverable" ? "discoverable" : "hidden");
      if (error) setMessage("Please apply the latest Pull database update before saving privacy settings.");
      if (preferences) {
        setLocation(preferences.location_detail);
        setUpdates(preferences.product_updates);
        setOnline(preferences.show_online_status);
      }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  async function save() {
    if (!userId) return;
    setSaving(true);
    setMessage("");
    const { error } = await createClient().from("member_preferences").upsert({
      user_id: userId,
      location_detail: location,
      product_updates: updates,
      show_online_status: online,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    setSaving(false);
    setMessage(error ? "Settings were not saved. Please check that database update 0005 has been applied." : "Your privacy and notification preferences have been saved.");
  }

  const toggleStyle = (active: boolean) => ({
    minWidth: 76, border: "1px solid #e8cbd5", borderRadius: 999,
    padding: "9px 14px", background: active ? "#641b3b" : "#fff",
    color: active ? "#fff" : "#641b3b", fontWeight: 800, cursor: "pointer"
  });

  return (
    <main className="container" style={{ maxWidth: 760, padding: "34px 0 72px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <a href="/dashboard">← Member space</a><a href="/safety">Safety centre</a>
      </header>
      <section className="feature" style={{ marginTop: 20, padding: "clamp(18px, 4vw, 30px)" }}>
        <span className="pill" style={{ color: "#a12b53", fontWeight: 800 }}>PRIVACY SETTINGS</span>
        <h1 className="serif" style={{ fontSize: "clamp(34px, 7vw, 44px)", color: "#641b3b", marginBottom: 8 }}>Your privacy, your choice.</h1>
        <p className="muted" style={{ lineHeight: 1.7 }}>Manage profile visibility from your Profile page and choose which optional updates you receive. Member locations are currently hidden throughout Pull. Your home address and precise GPS location are never displayed.</p>
        {loading ? <p role="status">Loading your settings…</p> : (
          <div style={{ display: "grid", gap: 24, marginTop: 28 }}>
            <section>
              <h2 style={{ fontSize: 18, color: "#641b3b" }}>Profile visibility</h2>
              <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>Change visibility from your Profile page, where your 18+ declaration is managed.</p>
              <p><strong>{visibility === "hidden" ? "Hidden" : "Discoverable"}</strong></p>
              <a href="/profile">Manage profile visibility →</a>
            </section>
            <section>
              <label htmlFor="location-detail" style={{ display: "block", fontWeight: 800, color: "#641b3b" }}>Location detail</label>
              <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>For privacy, your city and country are currently hidden from other members on Discovery and Matches. This preference is saved to your account but does not change what other members see yet.</p>
              <select id="location-detail" className="field" value={location} onChange={(event) => setLocation(event.target.value as LocationDetail)}>
                <option value="country">Country only</option><option value="city">City and country</option><option value="none">Do not show location</option>
              </select>
            </section>
            <section style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
                <div><strong>Product updates</strong><p className="muted" style={{ fontSize: 13, margin: "5px 0 0" }}>Optional product and feature notices.</p></div>
                <button type="button" role="switch" aria-checked={updates} aria-label="Product updates" onClick={() => setUpdates(value => !value)} style={toggleStyle(updates)}>{updates ? "On" : "Off"}</button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
                <div><strong>Show online status</strong><p className="muted" style={{ fontSize: 13, margin: "5px 0 0" }}>Keep your activity status private by default.</p></div>
                <button type="button" role="switch" aria-checked={online} aria-label="Show online status" onClick={() => setOnline(value => !value)} style={toggleStyle(online)}>{online ? "On" : "Off"}</button>
              </div>
            </section>
            <button type="button" className="btn btn-dark" disabled={saving || !userId} onClick={save}>{saving ? "Saving…" : "Save settings"}</button>
            {message && <p role="status" aria-live="polite" className="muted" style={{ padding: 12, borderRadius: 12, background: "#fff1f5", overflowWrap: "anywhere" }}>{message}</p>}
          </div>
        )}
      </section>
    </main>
  );
}
