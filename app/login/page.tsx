import LoginForm from './LoginForm';
import JoinForm from '../join/JoinForm';

export default function LoginPage() {
  return <main className="auth-shell">
    <header className="auth-header">
      <a href="/" className="brand-mark">pull<span>👙</span></a>
      <a href="/" className="auth-home-link">Back to home</a>
    </header>
    <div className="auth-layout">
      <section className="auth-intro">
        <span className="pill">18+ · HOOKUP • CONNECT • FUN</span>
        <h1 className="serif">Good connections<br/><span>start with a hello.</span></h1>
        <p>Meet people, explore chemistry and make connections on your own terms. Be clear about what you want. Respect every boundary.</p>
        <div className="auth-points"><span>♡ Adults only</span><span>◎ Worldwide outlook</span><span>✦ Respect first</span></div>
      </section>
      <section className="auth-card">
        <div className="auth-section">
          <span className="auth-kicker">WELCOME BACK</span>
          <h2 className="serif">Log in to Pull</h2>
          <p className="muted">Use your email and password to continue.</p>
          <LoginForm/>
        </div>
        <div className="auth-divider"><span>NEW TO PULL?</span></div>
        <div className="auth-section" id="signup">
          <h2 className="serif">Create your account</h2>
          <p className="muted">Join with your email. You must be 18 or older.</p>
          <JoinForm/>
        </div>
        <p className="auth-foot"><a href="/safety">Safety centre</a><span>·</span><a href="/terms">Terms</a><span>·</span><a href="/privacy">Privacy</a></p>
      </section>
    </div>
    <footer className="auth-footer">© {new Date().getFullYear()} pull👙 · Adults 18+ only</footer>
  </main>;
}