import LoginForm from './LoginForm';

export default function LoginPage() {
  return <main className="container" style={{maxWidth:560,padding:'clamp(36px,9vw,76px) 0'}}>
    <a href="/" aria-label="Back to Pull home">← Back to pull</a>
    <section className="feature" style={{marginTop:24,padding:'clamp(22px,5vw,36px)'}}>
      <span className="pill" style={{color:'#a12b53',fontWeight:800}}>PRIVATE TESTING · MEMBER ACCOUNT</span>
      <h1 className="serif" style={{fontSize:'clamp(36px,8vw,46px)',color:'#641b3b',margin:'14px 0 8px'}}>Welcome back.</h1>
      <p className="muted" style={{lineHeight:1.75}}>Sign in to your Pull test account. A successful sign-in takes you to account setup; it does not unlock discovery or other member features.</p>
      <LoginForm/>
      <p style={{textAlign:'center',marginTop:18}}><a href="/join">Create a test account</a></p>
      <a href="/safety" style={{display:'block',textAlign:'center',marginTop:18}}>Read the safety centre</a>
    </section>
    <p className="muted" style={{fontSize:12,textAlign:'center',marginTop:18}}>Adults 18+ only. Member features remain unavailable during private testing.</p>
  </main>;
}
