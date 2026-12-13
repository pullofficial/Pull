const tiles = [
  { icon: "💞", title: "Discover people", desc: "Explore real member profiles that are open to discovery.", href: "/discover", cta: "Explore members" },
  { icon: "✨", title: "Your profile", desc: "Edit your introduction, interests and visibility.", href: "/profile", cta: "Edit profile" },
  { icon: "💗", title: "Matches", desc: "See members who have liked you back.", href: "/matches", cta: "View matches" },
  { icon: "💬", title: "Messages", desc: "Talk privately with your mutual matches.", href: "/messages", cta: "Open messages" },
  { icon: "🛡️", title: "Safety centre", desc: "Report a concern or block a member.", href: "/safety", cta: "Open safety centre" },
  { icon: "⚙️", title: "Privacy settings", desc: "Manage your account's privacy preferences.", href: "/settings", cta: "Privacy settings" },
  { icon: "🔐", title: "Account & data", desc: "Review account and data-control information.", href: "/account", cta: "Account centre" }
];

export default function DashboardPage() {
  return (
    <main className="container" style={{ padding: "30px 0 70px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <a href="/" aria-label="Pull home" style={{ fontSize: 27, fontWeight: 900, color: "#641b3b" }}>pull<span style={{ color: "#f43f70" }}>👙</span></a>
        <nav aria-label="Main navigation" style={{ display: "flex", gap: 14, flexWrap: "wrap", fontWeight: 700, fontSize: 14 }}>
          <a href="/discover">Discover</a><a href="/matches">Matches</a><a href="/messages">Messages</a><a href="/profile">Profile</a><a href="/settings">Settings</a><a href="/safety">Safety</a>
        </nav>
      </header>

      <section className="hero-bg" style={{ borderRadius: 28, padding: "clamp(24px, 5vw, 42px)", margin: "26px 0" }}>
        <span className="pill" style={{ color: "#a12b53", fontWeight: 800 }}>YOUR MEMBER SPACE</span>
        <h1 className="serif" style={{ fontSize: "clamp(36px, 7vw, 60px)", color: "#4a1830", margin: "18px 0 8px" }}>Welcome to pull.</h1>
        <p style={{ maxWidth: 650, lineHeight: 1.7, color: "#68525d" }}>Manage your profile, discover members, see mutual matches and message your connections.</p>
        <p style={{ fontWeight: 900, letterSpacing: 2, color: "#641b3b" }}>HOOKUP • CONNECT • FUN</p>
        <a className="btn btn-dark" href="/discover" style={{ marginTop: 8 }}>Discover members</a>
      </section>

      <section aria-labelledby="space-heading">
        <h2 id="space-heading" className="serif" style={{ color: "#641b3b", fontSize: 28, marginBottom: 18 }}>Your connection space</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 18 }}>
          {tiles.map((tile) => (
            <article key={tile.title} className="feature">
              <div aria-hidden="true" style={{ fontSize: 34 }}>{tile.icon}</div>
              <h3 style={{ color: "#641b3b", fontSize: 21 }}>{tile.title}</h3>
              <p className="muted" style={{ lineHeight: 1.7 }}>{tile.desc}</p>
              <a className="btn btn-primary" href={tile.href} style={{ marginTop: 8 }}>{tile.cta} →</a>
            </article>
          ))}
        </div>
      </section>

      <aside className="feature" aria-label="Member feature status" style={{ marginTop: 22 }}>
        <strong style={{ color: "#a12b53" }}>Member feature status</strong>
        <p className="muted" style={{ lineHeight: 1.7, marginBottom: 0 }}>Profiles, likes, mutual matches, reports and blocks connect to your signed-in account. Private messaging requires the messaging database update. Some account and privacy controls are still being completed.</p>
      </aside>

      <footer style={{ marginTop: 28, display: "flex", gap: 18, flexWrap: "wrap", fontSize: 13 }}>
        <a href="/guidelines">Community guidelines</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/safety">Safety</a><a href="/account">Account centre</a>
      </footer>
    </main>
  );
}
