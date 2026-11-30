import JoinForm from './JoinForm';

const steps = [
  { number: '01', title: 'Create your account', detail: 'Register with your email and a strong password.' },
  { number: '02', title: 'Confirm your email', detail: 'Use the secure confirmation link sent to your inbox.' },
  { number: '03', title: 'Complete member checks', detail: 'Age assurance and safety setup are required before member features are enabled.' }
];

export default function Join() {
  return <main className="container" style={{maxWidth:760,padding:'44px 0 72px'}}>
    <a href="/" aria-label="Back to Pull home">← Back to pull</a>
    <section className="feature" style={{marginTop:22,padding:'clamp(22px,5vw,42px)'}}>
      <span style={{fontWeight:900,color:'#f43f70',letterSpacing:1}}>PULL · PRIVATE TESTING</span>
      <h1 className="serif" style={{fontSize:'clamp(34px,7vw,48px)',color:'#641b3b',margin:'12px 0'}}>Your next connection starts with safety.</h1>
      <p className="muted" style={{lineHeight:1.75,maxWidth:590}}>Create a real Pull account for private testing. This is not a public launch. Member discovery and interactions remain unavailable until age assurance, moderation and safety controls are ready.</p>
      <div aria-label="Account setup steps" style={{display:'grid',gap:14,marginTop:28}}>
        {steps.map(step=><div key={step.number} style={{display:'grid',gridTemplateColumns:'46px 1fr',gap:14,alignItems:'start',padding:16,border:'1px solid #f3dce4',borderRadius:18,background:'#fff'}}>
          <span aria-hidden="true" style={{color:'#f43f70',fontWeight:900,fontSize:18}}>{step.number}</span>
          <div><h2 style={{color:'#641b3b',fontSize:17,margin:'0 0 5px'}}>{step.title}</h2><p className="muted" style={{margin:0,lineHeight:1.6}}>{step.detail}</p></div>
        </div>)}
      </div>
      <JoinForm/>
      <nav aria-label="Registration information" style={{display:'flex',gap:16,flexWrap:'wrap',marginTop:22,fontSize:13}}>
        <a href="/privacy">Privacy notice</a><a href="/terms">Terms</a><a href="/guidelines">Community guidelines</a>
      </nav>
      <p className="muted" style={{fontSize:12,marginTop:20}}>Adults 18+ only. The registration declaration is not age verification. Do not email identity documents.</p>
    </section>
  </main>;
}
