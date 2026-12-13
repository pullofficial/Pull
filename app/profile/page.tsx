"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const countries = [
  { name: "Nigeria", code: "NG" }, { name: "United States", code: "US" },
  { name: "United Kingdom", code: "GB" }, { name: "Canada", code: "CA" },
  { name: "Germany", code: "DE" }, { name: "France", code: "FR" },
  { name: "Portugal", code: "PT" }, { name: "Spain", code: "ES" },
  { name: "Netherlands", code: "NL" }, { name: "Australia", code: "AU" },
  { name: "South Africa", code: "ZA" }
];
const choices = ["Travel", "Music", "Food", "Fitness", "Movies", "Art", "Reading", "Photography", "Sports", "Nature"];
const intentions = [
  { label: "Casual dating", value: "casual_dating" },
  { label: "Meet new people", value: "meet_people" },
  { label: "Meaningful connection", value: "meaningful_connection" }
];

export default function ProfilePage() {
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("NG");
  const [bio, setBio] = useState("");
  const [intent, setIntent] = useState("casual_dating");
  const [interests, setInterests] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<"hidden" | "discoverable">("hidden");
  const [ageDeclared, setAgeDeclared] = useState(false);
  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError || !user) {
        setMessage("Please log in to create and save your profile.");
        setLoading(false);
        return;
      }
      setUserId(user.id);
      const { data, error } = await supabase.from("profiles").select("display_name,bio,city,country_code,intention,interests,visibility,age_declared_at").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (error) {
        setMessage("We couldn't load your profile. Please check that the Pull profiles database setup has been applied.");
      } else if (data) {
        setProfileExists(true);
        setName(data.display_name ?? "");
        setBio(data.bio ?? "");
        setCity(data.city ?? "");
        setCountry((data.country_code ?? "NG").trim());
        setIntent(data.intention ?? "meet_people");
        setInterests(data.interests ?? []);
        setVisibility(data.visibility === "discoverable" ? "discoverable" : "hidden");
        setAgeDeclared(Boolean(data.age_declared_at));
      }
      setLoading(false);
    }
    loadProfile();
    return () => { active = false; };
  }, []);

  function toggleInterest(choice: string) {
    setInterests((current) => current.includes(choice)
      ? current.filter((item) => item !== choice)
      : current.length < 5 ? [...current, choice] : current);
  }

  async function saveProfile() {
    if (!userId) { setMessage("Please log in before saving your profile."); return; }
    if (!name.trim()) { setMessage("Please enter a display name."); return; }
    setSaving(true);
    setMessage("");
    const supabase = createClient();
    const payload = {
      display_name: name.trim(),
      bio: bio.trim(),
      city: city.trim() || null,
      country_code: country,
      intention: intent,
      interests,
      age_declared_at: ageDeclared ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    };

    // Avoid an upsert: a new profile must first be inserted as hidden under
    // the database's owner-insert policy. Visibility can be enabled afterward.
    const { data: existing, error: lookupError } = await supabase
      .from("profiles").select("id").eq("id", userId).maybeSingle();

    let error = lookupError;
    if (!error && existing) {
      const result = await supabase.from("profiles")
        .update({ ...payload, visibility: ageDeclared ? visibility : "hidden" })
        .eq("id", userId);
      error = result.error;
    } else if (!error) {
      const result = await supabase.from("profiles")
        .insert({ id: userId, ...payload, visibility: "hidden" });
      error = result.error;
      if (!error) { setVisibility("hidden"); setProfileExists(true); }
    }

    setSaving(false);
    if (!error && !ageDeclared) setVisibility("hidden");
    setMessage(error
      ? `We couldn't save your profile: ${error.message}`
      : "Your profile has been saved privately. You can now choose to make it discoverable.");
  }

  const selectedCountry = countries.find((item) => item.code === country)?.name ?? country;
  const selectedIntent = intentions.find((item) => item.value === intent)?.label ?? "Meet new people";

  return (
    <main className="container" style={{ maxWidth: 760, padding: "34px 0 70px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <a href="/dashboard">← Member space</a>
        <a href="/safety">Safety guide</a>
      </header>
      <section className="feature" style={{ marginTop: 20, padding: "clamp(18px, 4vw, 30px)" }}>
        <span className="pill" style={{ color: "#a12b53", fontWeight: 800 }}>PRIVATE PROFILE SETUP</span>
        <h1 className="serif" style={{ fontSize: "clamp(34px, 7vw, 44px)", color: "#641b3b", marginBottom: 8 }}>Create your introduction.</h1>
        <p className="muted" style={{ lineHeight: 1.7 }}>Your details are saved to your signed-in Pull account. Confirm you are 18 or older to make your profile discoverable.</p>

        {loading ? <p className="muted" role="status">Loading your profile…</p> : (
          <div style={{ display: "grid", gap: 17, marginTop: 24 }}>
            <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Display name
              <input className="field" value={name} onChange={(event) => setName(event.target.value)} maxLength={40} placeholder="What should people call you?" autoComplete="nickname" />
              <span className="muted" style={{ fontSize: 12 }}>{name.length}/40 characters</span>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 12 }}>
              <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>City (optional)
                <input className="field" value={city} onChange={(event) => setCity(event.target.value)} maxLength={80} placeholder="City or leave blank" autoComplete="address-level2" />
              </label>
              <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Country
                <select className="field" value={country} onChange={(event) => setCountry(event.target.value)}>{countries.map((value) => <option key={value.code} value={value.code}>{value.name}</option>)}</select>
              </label>
            </div>
            <p className="muted" style={{ fontSize: 12, margin: "-8px 0 0" }}>Only broad location is stored. Never enter your street address or precise GPS location.</p>
            <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>A little about you
              <textarea className="field" rows={4} maxLength={500} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Share a little about your personality and interests." />
              <span className="muted" style={{ fontSize: 12 }}>{bio.length}/500 characters</span>
            </label>
            <label style={{ display: "grid", gap: 7, fontWeight: 700 }}>Your intention
              <select className="field" value={intent} onChange={(event) => setIntent(event.target.value)}>
                {intentions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 700 }}>Choose up to 5 interests</legend>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                {choices.map((choice) => {
                  const selected = interests.includes(choice);
                  return <button key={choice} type="button" aria-pressed={selected} onClick={() => toggleInterest(choice)} className="pill" style={{ cursor: "pointer", borderColor: selected ? "#f43f70" : "#f4c8d5", background: selected ? "#ffe6ed" : "#fff8fa" }}>{selected ? "✓ " : ""}{choice}</button>;
                })}
              </div>
              <p className="muted" aria-live="polite" style={{ fontSize: 12 }}>{interests.length}/5 selected</p>
            </fieldset>
            <section className="feature" aria-label="Live profile preview" style={{ background: "#fff8fa" }}>
              <strong style={{ color: "#641b3b" }}>Profile preview · private</strong>
              <h2 className="serif" style={{ color: "#641b3b", marginBottom: 5 }}>{name.trim() || "Your name"}{city.trim() ? " · " + city.trim() : ""}</h2>
              <p className="muted">{selectedCountry} · {selectedIntent}</p>
              <p style={{ lineHeight: 1.7, overflowWrap: "anywhere" }}>{bio.trim() || "Your introduction will appear here."}</p>
              <p className="muted" style={{ fontSize: 13 }}>{interests.join(" · ") || "Your interests will appear here."}</p>
            </section>
            <section className="feature" style={{ background: "#fff8fa" }}>
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", lineHeight: 1.5 }}>
                <input type="checkbox" checked={ageDeclared} onChange={(event) => setAgeDeclared(event.target.checked)} />
                <span>I confirm that I am 18 years old or older. This is my own declaration, not independent age verification.</span>
              </label>
              <strong style={{ color: "#641b3b", display: "block", marginTop: 16 }}>Profile visibility</strong>
              <p className="muted" style={{ lineHeight: 1.6 }}>{visibility === "discoverable" ? "Your profile is marked discoverable." : "Your profile is hidden from other members."}</p>
              {ageDeclared ? (
                <button type="button" className="btn" disabled={saving || !profileExists} onClick={async () => {
                  if (!profileExists) { setMessage("Save your profile first, then you can change its visibility."); return; }
                  setSaving(true); setMessage("");
                  const next = visibility === "hidden" ? "discoverable" : "hidden";
                  const { error } = await createClient().from("profiles").update({ visibility: next, age_declared_at: ageDeclared ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq("id", userId);
                  if (!error) setVisibility(next);
                  setMessage(error ? "We couldn't update visibility. Please try again." : next === "discoverable" ? "Your profile is now discoverable." : "Your profile is hidden.");
                  setSaving(false);
                }}>{visibility === "hidden" ? "Make profile discoverable" : "Hide my profile"}</button>
              ) : <p className="muted" style={{ fontSize: 13 }}>Confirm that you are 18 or older below to unlock profile visibility. Saving without this declaration will keep your profile hidden.</p>}
            </section>
            <button className="btn btn-primary" type="button" disabled={saving || !userId} onClick={saveProfile} style={{ opacity: saving || !userId ? .65 : 1 }}>{saving ? "Saving…" : "Save profile"}</button>
            {message && <p role="status" aria-live="polite" className="muted" style={{ padding: 12, borderRadius: 12, background: "#fff1f5", overflowWrap: "anywhere" }}>{message}</p>}
          </div>
        )}
      </section>
    </main>
  );
}
