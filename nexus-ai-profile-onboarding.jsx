import { useState, useEffect, useRef } from "react";

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const TIERS = {
  spark: { label:"Spark", color:"#16A34A", bg:"#F0FDF4", border:"#BBF7D0" },
  pro:   { label:"Pro",   color:"#2563EB", bg:"#EFF6FF", border:"#BFDBFE" },
  elite: { label:"Elite", color:"#9333EA", bg:"#FAF5FF", border:"#E9D5FF" },
};

// ─── MOCK DATA ─────────────────────────────────────────────────────────────────
const EXPERT = {
  id:"e1", name:"Valentina Ríos", role:"AI Sales Systems", tier:"elite",
  avatar:"VR", available:true, rate:"$120/hr", projects:34, rating:4.98,
  reviews:28, responseTime:"< 2h", successRate:"100%",
  location:"Bogotá, Colombia", languages:["Español","Inglés"],
  headline:"Transformo equipos de ventas con IA. En promedio mis clientes cierran 40% más deals en 90 días.",
  bio:"Llevo 4 años implementando sistemas de ventas con IA en empresas B2B de LATAM. Antes de ser consultora independiente, fui Head of Sales Operations en una SaaS que escaló de $0 a $8M ARR. Combino conocimiento profundo de procesos comerciales con herramientas de IA para crear sistemas que realmente funcionan.",
  certs:[
    { name:"DeepLearning.AI", year:"2024", icon:"🎓" },
    { name:"Platzi Expert", year:"2023", icon:"🏆" },
    { name:"HubSpot Advanced", year:"2024", icon:"🏅" },
    { name:"Verified by NexusAI", year:"2024", icon:"✦" },
  ],
  tags:["CRM AI","Lead Scoring","Sales Automation","Pipeline Optimization","Outreach AI","Revenue Intelligence"],
  tools:["HubSpot","Salesforce","Clay","Apollo","ChatGPT API","Make.com","Zapier"],
  results:[
    { metric:"+40%", label:"Tasa de cierre promedio", icon:"📈" },
    { metric:"3x",   label:"Leads calificados/mes",   icon:"🎯" },
    { metric:"-60%", label:"Tiempo en tareas manuales",icon:"⚡" },
  ],
  cases:[
    { company:"SaaS Startup B2B", tier:"elite", title:"Pipeline de ventas automatizado con IA", duration:"6 semanas", value:"$4,200", result:"El equipo de 3 vendedores pasó de 20 a 58 demos/mes. El CRM ahora califica leads automáticamente con 87% de precisión.", rating:5.0, reviewer:"Carlos M. · CEO" },
    { company:"Fintech LATAM", tier:"elite", title:"Sistema de outreach hiperpersonalizado", duration:"4 semanas", value:"$3,800", result:"Tasa de respuesta en cold email pasó de 3% a 18%. Se automatizaron 200 secuencias personalizadas por semana.", rating:5.0, reviewer:"Ana L. · Head of Sales" },
    { company:"E-commerce Regional", tier:"pro", title:"Lead scoring con modelos predictivos", duration:"3 semanas", value:"$2,100", result:"Identificamos el 20% de leads con 80% de probabilidad de compra. El equipo ahora enfoca su tiempo donde importa.", rating:4.9, reviewer:"Miguel R. · Growth Lead" },
  ],
  reviews:[
    { text:"Valentina no solo implementa herramientas, entiende profundamente cómo vende tu equipo y construye alrededor de eso. Resultado real, no demos vacíos.", author:"Carlos M.", company:"SaaS Startup", rating:5, date:"Feb 2025" },
    { text:"Entregó antes de tiempo y el sistema superó las expectativas. Muy buena comunicación durante todo el proceso.", author:"Ana L.", company:"Fintech LATAM", rating:5, date:"Ene 2025" },
    { text:"Profesional, clara y orientada a resultados. Ya contratamos un segundo proyecto con ella.", author:"Miguel R.", company:"E-commerce", rating:5, date:"Dic 2024" },
  ],
  packages:[
    { name:"Diagnóstico", price:"$400", duration:"1 semana", items:["Auditoría completa del proceso de ventas","Identificación de 5 automatizaciones clave","Roadmap de implementación priorizado","1 sesión de presentación (60 min)"], highlighted:false },
    { name:"Implementación", price:"$2,400", duration:"4–6 semanas", items:["Todo lo del Diagnóstico","Configuración completa del sistema","Integración con tu CRM actual","3 automatizaciones operativas","Capacitación del equipo","1 mes de soporte post-lanzamiento"], highlighted:true },
    { name:"Transformación", price:"$5,500", duration:"3 meses", items:["Todo lo de Implementación","Sistema completo de revenue intelligence","Modelos predictivos personalizados","Onboarding completo del equipo","3 meses de acompañamiento continuo"], highlighted:false },
  ],
};

const ONBOARDING_STEPS = [
  { id:1, title:"Tu empresa",       icon:"🏢", desc:"Cuéntanos sobre tu negocio" },
  { id:2, title:"El problema",      icon:"🎯", desc:"¿Qué quieres resolver?" },
  { id:3, title:"Presupuesto",      icon:"💰", desc:"¿Con cuánto cuentas?" },
  { id:4, title:"Tu match",         icon:"✦",  desc:"Tu experto ideal" },
];

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function TierBadge({ tier }) {
  const t = TIERS[tier];
  return <span style={{ background:t.bg, color:t.color, border:`1px solid ${t.border}`, padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700 }}>{t.label}</span>;
}

function Stars({ rating, size=13 }) {
  return (
    <span style={{ fontSize:size, letterSpacing:1 }}>
      {"★".repeat(Math.floor(rating))}{rating % 1 >= 0.5 ? "½" : ""}
    </span>
  );
}

function Btn({ children, onClick, variant="dark", small=false, full=false, disabled=false }) {
  const base = { border:"none", borderRadius:8, fontWeight:650, cursor:disabled?"not-allowed":"pointer", fontFamily:"inherit", transition:"all 0.15s", opacity:disabled?0.4:1, width:full?"100%":"auto" };
  const size = small ? { padding:"7px 14px", fontSize:12.5 } : { padding:"11px 22px", fontSize:14 };
  const styles = {
    dark:    { background:"#0A0A0A", color:"#fff" },
    outline: { background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB" },
    ghost:   { background:"#F4F4F5", color:"#374151", border:"1px solid transparent" },
    tier:    { background:"#FAF5FF", color:"#9333EA", border:"1px solid #E9D5FF" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...size, ...styles[variant] }}>{children}</button>;
}

function SLabel({ children, style={} }) {
  return <div style={{ fontSize:11, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10, ...style }}>{children}</div>;
}

function Card({ children, style={} }) {
  return <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:14, ...style }}>{children}</div>;
}

// ─── EXPERT PROFILE ───────────────────────────────────────────────────────────
function ExpertProfile({ onHire }) {
  const [tab, setTab] = useState("casos");
  const [selectedPkg, setSelectedPkg] = useState(1);
  const e = EXPERT;

  return (
    <div style={{ maxWidth:1080, margin:"0 auto", padding:"40px 32px 80px" }}>

      {/* HERO SECTION */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:32, marginBottom:40 }}>

        {/* Left — identity */}
        <div>
          <div style={{ display:"flex", gap:20, alignItems:"flex-start", marginBottom:24 }}>
            {/* Avatar */}
            <div style={{ width:80, height:80, borderRadius:20, background: TIERS[e.tier].bg, border:`2px solid ${TIERS[e.tier].border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, fontWeight:800, color:TIERS[e.tier].color, flexShrink:0 }}>
              {e.avatar}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:8, flexWrap:"wrap" }}>
                <h1 style={{ fontSize:28, fontWeight:700, letterSpacing:"-1px", color:"#0A0A0A" }}>{e.name}</h1>
                <TierBadge tier={e.tier} />
                <span style={{ background:"#F0FDF4", color:"#15803D", border:"1px solid #BBF7D0", padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700, display:"flex", alignItems:"center", gap:4 }}>
                  <span style={{ width:6, height:6, background:"#22C55E", borderRadius:"50%", display:"inline-block" }} /> Disponible
                </span>
              </div>
              <div style={{ fontSize:16, color:"#555", fontWeight:500, marginBottom:8 }}>{e.role}</div>
              <div style={{ fontSize:14, color:"#888" }}>📍 {e.location} · 🌐 {e.languages.join(", ")}</div>
            </div>
          </div>

          {/* Headline */}
          <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:12, padding:"16px 20px", marginBottom:20 }}>
            <p style={{ fontSize:16, color:"#374151", lineHeight:1.7, fontStyle:"italic" }}>"{e.headline}"</p>
          </div>

          {/* Results */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:20 }}>
            {e.results.map(r=>(
              <div key={r.label} style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:10, padding:"14px 16px", textAlign:"center" }}>
                <div style={{ fontSize:22, marginBottom:4 }}>{r.icon}</div>
                <div style={{ fontSize:22, fontWeight:800, letterSpacing:"-1px", color:"#0A0A0A" }}>{r.metric}</div>
                <div style={{ fontSize:12, color:"#9CA3AF", marginTop:2, lineHeight:1.4 }}>{r.label}</div>
              </div>
            ))}
          </div>

          {/* Stats row */}
          <div style={{ display:"flex", gap:24, padding:"16px 20px", background:"#fff", border:"1px solid #E5E7EB", borderRadius:12 }}>
            {[["⭐ "+e.rating,"Calificación"],[e.projects+" proyectos","Completados"],[e.successRate,"Tasa de éxito"],[e.responseTime,"Tiempo de respuesta"]].map(([v,l])=>(
              <div key={l}>
                <div style={{ fontSize:14, fontWeight:700, color:"#0A0A0A" }}>{v}</div>
                <div style={{ fontSize:12, color:"#9CA3AF", marginTop:1 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — contact card */}
        <div style={{ position:"sticky", top:80 }}>
          <Card style={{ padding:24, boxShadow:"0 4px 20px rgba(0,0,0,0.06)" }}>
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:13, color:"#9CA3AF", marginBottom:4 }}>Desde</div>
              <div style={{ fontSize:28, fontWeight:800, letterSpacing:"-1px" }}>$400 <span style={{ fontSize:14, fontWeight:500, color:"#9CA3AF" }}>· diagnóstico</span></div>
            </div>

            <Btn onClick={onHire} variant="dark" full>Contratar a Valentina →</Btn>
            <Btn onClick={()=>{}} variant="outline" full style={{ marginTop:10 }}>Enviar mensaje</Btn>

            <div style={{ marginTop:20, display:"flex", flexDirection:"column", gap:8 }}>
              {[["🔒","Pago seguro en escrow","Tu dinero protegido hasta aprobar"],["⚡","Responde en < 2h","Alta disponibilidad actual"],["✦","Verificada por NexusAI","Parte del top 3%"],["↩","Garantía de satisfacción","Disputa protegida"]].map(([icon,title,sub])=>(
                <div key={title} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                  <span style={{ fontSize:14, marginTop:1 }}>{icon}</span>
                  <div>
                    <div style={{ fontSize:12.5, fontWeight:650, color:"#374151" }}>{title}</div>
                    <div style={{ fontSize:11.5, color:"#9CA3AF" }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* TABS */}
      <div style={{ borderBottom:"1px solid #F0F0F0", marginBottom:28, display:"flex", gap:0 }}>
        {[["casos","Casos de éxito"],["paquetes","Paquetes"],["bio","Sobre mí"],["certs","Certificaciones"],["reviews","Reseñas ("+e.reviews+")"]].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} style={{ background:"none", border:"none", borderBottom: tab===v?"2px solid #0A0A0A":"2px solid transparent", padding:"10px 20px 12px", fontSize:14, fontWeight: tab===v?650:500, color: tab===v?"#0A0A0A":"#9CA3AF", cursor:"pointer", fontFamily:"inherit", transition:"color 0.15s", whiteSpace:"nowrap" }}>{l}</button>
        ))}
      </div>

      {/* CASOS */}
      {tab==="casos" && (
        <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
          {e.cases.map((c,i)=>(
            <Card key={i} style={{ padding:28 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:20, marginBottom:16 }}>
                <div>
                  <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:8 }}>
                    <TierBadge tier={c.tier} />
                    <span style={{ fontSize:12.5, color:"#9CA3AF" }}>· {c.company}</span>
                  </div>
                  <h3 style={{ fontSize:18, fontWeight:700, letterSpacing:"-0.5px", marginBottom:4 }}>{c.title}</h3>
                  <div style={{ fontSize:13, color:"#9CA3AF" }}>{c.duration} · {c.value}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <Stars rating={c.rating} size={14} />
                  <div style={{ fontSize:12, color:"#9CA3AF", marginTop:2 }}>{c.rating.toFixed(1)} · {c.reviewer}</div>
                </div>
              </div>
              <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:10, padding:"14px 18px" }}>
                <div style={{ fontSize:11.5, fontWeight:700, color:"#15803D", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.06em" }}>Resultado obtenido</div>
                <p style={{ fontSize:14, color:"#374151", lineHeight:1.7 }}>{c.result}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* PAQUETES */}
      {tab==="paquetes" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
          {e.packages.map((p,i)=>(
            <div key={i} onClick={()=>setSelectedPkg(i)}
              style={{ background:"#fff", border:"1.5px solid", borderColor: p.highlighted?"#0A0A0A": selectedPkg===i?"#9333EA":"#E5E7EB", borderRadius:16, padding:24, cursor:"pointer", position:"relative", transition:"all 0.15s", boxShadow: p.highlighted?"0 4px 20px rgba(0,0,0,0.08)":"none" }}>
              {p.highlighted && (
                <div style={{ position:"absolute", top:-1, left:"50%", transform:"translateX(-50%)", background:"#0A0A0A", color:"#fff", fontSize:10.5, fontWeight:700, padding:"3px 14px", borderRadius:"0 0 8px 8px", letterSpacing:"0.05em", whiteSpace:"nowrap" }}>MÁS CONTRATADO</div>
              )}
              <div style={{ fontSize:16, fontWeight:700, letterSpacing:"-0.3px", marginBottom:4 }}>{p.name}</div>
              <div style={{ fontSize:26, fontWeight:800, letterSpacing:"-1px", marginBottom:2 }}>{p.price}</div>
              <div style={{ fontSize:13, color:"#9CA3AF", marginBottom:20 }}>{p.duration}</div>
              <div style={{ display:"flex", flexDirection:"column", gap:9, marginBottom:24 }}>
                {p.items.map(item=>(
                  <div key={item} style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                    <span style={{ color:"#15803D", fontWeight:700, fontSize:13, flexShrink:0, marginTop:1 }}>✓</span>
                    <span style={{ fontSize:13.5, color:"#374151", lineHeight:1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
              <Btn onClick={onHire} variant={p.highlighted?"dark":"outline"} full>Contratar {p.name}</Btn>
            </div>
          ))}
        </div>
      )}

      {/* BIO */}
      {tab==="bio" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
          <Card style={{ padding:28 }}>
            <SLabel>Sobre mí</SLabel>
            <p style={{ fontSize:15, color:"#374151", lineHeight:1.8 }}>{e.bio}</p>
          </Card>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <Card style={{ padding:22 }}>
              <SLabel>Herramientas que domina</SLabel>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {e.tools.map(t=>(
                  <span key={t} style={{ background:"#F4F4F5", color:"#374151", padding:"5px 12px", borderRadius:7, fontSize:13, fontWeight:500 }}>{t}</span>
                ))}
              </div>
            </Card>
            <Card style={{ padding:22 }}>
              <SLabel>Especialidades</SLabel>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {e.tags.map(t=>(
                  <span key={t} style={{ background:"#EFF6FF", color:"#2563EB", border:"1px solid #BFDBFE", padding:"4px 11px", borderRadius:6, fontSize:12.5, fontWeight:600 }}>{t}</span>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* CERTS */}
      {tab==="certs" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:14 }}>
          {e.certs.map((c,i)=>(
            <Card key={i} style={{ padding:20, display:"flex", gap:14, alignItems:"center" }}>
              <div style={{ width:44, height:44, borderRadius:10, background:"#F9FAFB", border:"1px solid #F0F0F0", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>{c.icon}</div>
              <div>
                <div style={{ fontSize:15, fontWeight:650 }}>{c.name}</div>
                <div style={{ fontSize:12.5, color:"#9CA3AF", marginTop:2 }}>Obtenido en {c.year}</div>
              </div>
              {c.name.includes("NexusAI") && (
                <span style={{ marginLeft:"auto", background:"#FAF5FF", color:"#9333EA", border:"1px solid #E9D5FF", padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700 }}>Verificado</span>
              )}
            </Card>
          ))}
          <Card style={{ padding:20, background:"#F9FAFB", border:"1px dashed #E5E7EB", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
            <span style={{ fontSize:13.5, color:"#9CA3AF" }}>+ 3 certificaciones más en verificación</span>
          </Card>
        </div>
      )}

      {/* REVIEWS */}
      {tab==="reviews" && (
        <div>
          <div style={{ display:"flex", gap:20, alignItems:"center", marginBottom:28, background:"#fff", border:"1px solid #E5E7EB", borderRadius:14, padding:"20px 24px" }}>
            <div style={{ textAlign:"center", paddingRight:20, borderRight:"1px solid #F0F0F0" }}>
              <div style={{ fontSize:48, fontWeight:800, letterSpacing:"-2px", lineHeight:1 }}>{e.rating}</div>
              <Stars rating={e.rating} size={16} />
              <div style={{ fontSize:12.5, color:"#9CA3AF", marginTop:4 }}>{e.reviews} reseñas</div>
            </div>
            <div style={{ flex:1 }}>
              {[5,4,3,2,1].map(star=>{
                const pct = star===5?85:star===4?12:3;
                return (
                  <div key={star} style={{ display:"flex", gap:10, alignItems:"center", marginBottom:5 }}>
                    <span style={{ fontSize:12, color:"#9CA3AF", width:8 }}>{star}</span>
                    <span style={{ fontSize:12 }}>★</span>
                    <div style={{ flex:1, height:6, background:"#F0F0F0", borderRadius:3, overflow:"hidden" }}>
                      <div style={{ width:`${pct}%`, height:"100%", background:"#0A0A0A", borderRadius:3 }} />
                    </div>
                    <span style={{ fontSize:12, color:"#9CA3AF", width:28, textAlign:"right" }}>{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {e.reviews.map ? e.reviews.map((r,i)=>(
              <Card key={i} style={{ padding:22 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
                  <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                    <div style={{ width:34, height:34, borderRadius:9, background:"#F4F4F5", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700 }}>{r.author[0]}</div>
                    <div>
                      <div style={{ fontSize:13.5, fontWeight:650 }}>{r.author}</div>
                      <div style={{ fontSize:12, color:"#9CA3AF" }}>{r.company}</div>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <Stars rating={r.rating} size={13} />
                    <div style={{ fontSize:12, color:"#9CA3AF", marginTop:2 }}>{r.date}</div>
                  </div>
                </div>
                <p style={{ fontSize:14, color:"#374151", lineHeight:1.7 }}>"{r.text}"</p>
              </Card>
            )) : null}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ONBOARDING FLOW ──────────────────────────────────────────────────────────
function OnboardingFlow({ onComplete }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    companyName:"", industry:"", size:"", website:"",
    problem:"", area:"", urgency:"",
    budget:"", timeline:"",
  });
  const [matching, setMatching] = useState(false);
  const [matched, setMatched] = useState(false);
  const [matchProgress, setMatchProgress] = useState(0);

  const TOTAL_STEPS = 4;

  const handleNext = () => {
    if (step === 3) {
      setStep(4);
      setMatching(true);
      let p = 0;
      const interval = setInterval(()=>{
        p += Math.random() * 18 + 5;
        if (p >= 100) { p = 100; clearInterval(interval); setTimeout(()=>{ setMatching(false); setMatched(true); }, 400); }
        setMatchProgress(Math.min(p, 100));
      }, 280);
    } else {
      setStep(s => s + 1);
    }
  };

  const canNext = () => {
    if (step===1) return data.companyName && data.industry && data.size;
    if (step===2) return data.problem && data.area;
    if (step===3) return data.budget;
    return false;
  };

  const suggestedTier = data.budget==="menos500"?"spark":data.budget==="500-5000"?"pro":"elite";

  return (
    <div style={{ minHeight:"calc(100vh - 58px)", display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 20px", background:"#FAFAFA" }}>
      <div style={{ width:"100%", maxWidth:600 }}>

        {/* Progress header */}
        {step < 4 && (
          <div style={{ marginBottom:32 }}>
            {/* Step indicators */}
            <div style={{ display:"flex", gap:8, marginBottom:20, justifyContent:"center" }}>
              {ONBOARDING_STEPS.map((s,i)=>(
                <div key={s.id} style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:32, height:32, borderRadius:8, background: step>s.id?"#0A0A0A": step===s.id?"#0A0A0A":"#F0F0F0", color: step>=s.id?"#fff":"#9CA3AF", display:"flex", alignItems:"center", justifyContent:"center", fontSize: step>s.id?14:13, transition:"all 0.3s", fontWeight:700 }}>
                    {step>s.id ? "✓" : s.icon}
                  </div>
                  {i < ONBOARDING_STEPS.length-1 && (
                    <div style={{ width:40, height:2, background: step>s.id?"#0A0A0A":"#E5E7EB", borderRadius:1, transition:"background 0.3s" }} />
                  )}
                </div>
              ))}
            </div>
            {/* Bar */}
            <div style={{ height:3, background:"#F0F0F0", borderRadius:2, marginBottom:6 }}>
              <div style={{ width:`${((step-1)/3)*100}%`, height:"100%", background:"#0A0A0A", borderRadius:2, transition:"width 0.4s ease" }} />
            </div>
            <div style={{ textAlign:"center", fontSize:12.5, color:"#9CA3AF" }}>Paso {step} de 3 · {ONBOARDING_STEPS[step-1]?.desc}</div>
          </div>
        )}

        {/* STEP 1 — Company */}
        {step===1 && (
          <Card style={{ padding:36, animation:"slideUp 0.3s ease" }}>
            <h2 style={{ fontSize:24, fontWeight:700, letterSpacing:"-0.8px", marginBottom:6 }}>Cuéntanos sobre tu empresa</h2>
            <p style={{ fontSize:14.5, color:"#9CA3AF", marginBottom:28, lineHeight:1.6 }}>En 2 minutos configuramos tu perfil y encontramos el experto ideal.</p>
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Nombre de la empresa *</label>
                <input value={data.companyName} onChange={e=>setData({...data,companyName:e.target.value})} placeholder="Mi Empresa S.A.S" style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A", transition:"border-color 0.15s" }}
                  onFocus={e=>e.target.style.borderColor="#0A0A0A"} onBlur={e=>e.target.style.borderColor="#E5E7EB"} />
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                <div>
                  <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Industria *</label>
                  <select value={data.industry} onChange={e=>setData({...data,industry:e.target.value})} style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color: data.industry?"#0A0A0A":"#9CA3AF" }}>
                    <option value="">Seleccionar</option>
                    {["E-commerce","SaaS / Tech","Servicios B2B","Retail","Fintech","Salud","Educación","Agencia","Otro"].map(i=><option key={i}>{i}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Tamaño del equipo *</label>
                  <select value={data.size} onChange={e=>setData({...data,size:e.target.value})} style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color: data.size?"#0A0A0A":"#9CA3AF" }}>
                    <option value="">Seleccionar</option>
                    {["Solo fundador","2–5 personas","6–20 personas","21–100 personas","100+ personas"].map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Sitio web <span style={{ color:"#9CA3AF", fontWeight:400 }}>(opcional)</span></label>
                <input value={data.website} onChange={e=>setData({...data,website:e.target.value})} placeholder="https://miempresa.com" style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
              </div>
              <Btn onClick={handleNext} disabled={!canNext()} variant="dark" full>Continuar →</Btn>
            </div>
          </Card>
        )}

        {/* STEP 2 — Problem */}
        {step===2 && (
          <Card style={{ padding:36, animation:"slideUp 0.3s ease" }}>
            <h2 style={{ fontSize:24, fontWeight:700, letterSpacing:"-0.8px", marginBottom:6 }}>¿Qué quieres resolver?</h2>
            <p style={{ fontSize:14.5, color:"#9CA3AF", marginBottom:28, lineHeight:1.6 }}>Cuéntanos el problema. No necesitas saber de IA para describirlo.</p>
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:10 }}>Área de implementación *</label>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                  {[["Ventas","📊"],["Marketing","📣"],["Contenido / UGC","🎬"],["Operaciones","⚙"],["Atención al cliente","💬"],["Finanzas","💰"]].map(([area,icon])=>(
                    <div key={area} onClick={()=>setData({...data,area})}
                      style={{ border:"1.5px solid", borderColor: data.area===area?"#0A0A0A":"#E5E7EB", borderRadius:10, padding:"12px 10px", cursor:"pointer", textAlign:"center", background: data.area===area?"#0A0A0A":"#fff", transition:"all 0.15s" }}>
                      <div style={{ fontSize:20, marginBottom:4 }}>{icon}</div>
                      <div style={{ fontSize:12.5, fontWeight:600, color: data.area===area?"#fff":"#374151" }}>{area}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Describe tu problema *</label>
                <textarea value={data.problem} onChange={e=>setData({...data,problem:e.target.value})} rows={4}
                  placeholder="Ej: Quiero hacer videos UGC para mis productos de TikTok pero no sé cómo usar IA para hacerlos rápido y que se vean profesionales..."
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", resize:"none", outline:"none", lineHeight:1.6, color:"#0A0A0A", transition:"border-color 0.15s" }}
                  onFocus={e=>e.target.style.borderColor="#0A0A0A"} onBlur={e=>e.target.style.borderColor="#E5E7EB"} />
              </div>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Urgencia</label>
                <div style={{ display:"flex", gap:8 }}>
                  {[["Lo antes posible","🔥"],["En 1–2 semanas","⚡"],["Sin prisa","🌱"]].map(([u,icon])=>(
                    <div key={u} onClick={()=>setData({...data,urgency:u})}
                      style={{ flex:1, border:"1.5px solid", borderColor: data.urgency===u?"#0A0A0A":"#E5E7EB", borderRadius:8, padding:"10px", cursor:"pointer", textAlign:"center", background: data.urgency===u?"#F9FAFB":"#fff", transition:"all 0.15s" }}>
                      <div style={{ fontSize:16, marginBottom:3 }}>{icon}</div>
                      <div style={{ fontSize:12, fontWeight:600, color:"#374151" }}>{u}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <Btn onClick={()=>setStep(1)} variant="ghost" full>← Volver</Btn>
                <Btn onClick={handleNext} disabled={!canNext()} variant="dark" full>Continuar →</Btn>
              </div>
            </div>
          </Card>
        )}

        {/* STEP 3 — Budget */}
        {step===3 && (
          <Card style={{ padding:36, animation:"slideUp 0.3s ease" }}>
            <h2 style={{ fontSize:24, fontWeight:700, letterSpacing:"-0.8px", marginBottom:6 }}>¿Con cuánto cuentas?</h2>
            <p style={{ fontSize:14.5, color:"#9CA3AF", marginBottom:28, lineHeight:1.6 }}>Esto define qué tier de experto es el más adecuado para ti.</p>
            <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
              {[
                ["menos500","Menos de $500","Tier Spark · Juniors supervisados · Proyectos simples","spark"],
                ["500-5000","$500 – $5,000","Tier Pro · Expertos verificados · Calidad consistente","pro"],
                ["mas5000","Más de $5,000","Tier Elite · Top 3% · Proyectos complejos · Garantía","elite"],
              ].map(([val,label,sub,tier])=>(
                <div key={val} onClick={()=>setData({...data,budget:val})}
                  style={{ border:"1.5px solid", borderColor: data.budget===val?TIERS[tier].color:"#E5E7EB", borderRadius:12, padding:"16px 18px", cursor:"pointer", background: data.budget===val?TIERS[tier].bg:"#fff", transition:"all 0.2s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ fontSize:15, fontWeight:700, color:"#0A0A0A", marginBottom:4 }}>{label}</div>
                      <div style={{ fontSize:13, color: data.budget===val?TIERS[tier].color:"#9CA3AF", fontWeight: data.budget===val?600:400 }}>{sub}</div>
                    </div>
                    <div style={{ width:20, height:20, borderRadius:"50%", border:`2px solid`, borderColor: data.budget===val?TIERS[tier].color:"#D1D5DB", background: data.budget===val?TIERS[tier].color:"transparent", transition:"all 0.2s", flexShrink:0 }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <Btn onClick={()=>setStep(2)} variant="ghost" full>← Volver</Btn>
              <Btn onClick={handleNext} disabled={!canNext()} variant="dark" full>Encontrar mi experto →</Btn>
            </div>
          </Card>
        )}

        {/* STEP 4 — Matching */}
        {step===4 && (
          <div style={{ animation:"slideUp 0.3s ease" }}>
            {matching && (
              <Card style={{ padding:48, textAlign:"center" }}>
                <div style={{ fontSize:40, marginBottom:20, animation:"pulse 1.5s ease infinite" }}>✦</div>
                <h3 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", marginBottom:8 }}>Analizando tu caso...</h3>
                <p style={{ fontSize:14, color:"#9CA3AF", marginBottom:28, lineHeight:1.6 }}>Revisando {Math.floor(matchProgress/100*340)} expertos disponibles en base a tu problema y presupuesto.</p>
                <div style={{ height:6, background:"#F0F0F0", borderRadius:3, marginBottom:10, overflow:"hidden" }}>
                  <div style={{ width:`${matchProgress}%`, height:"100%", background:"#0A0A0A", borderRadius:3, transition:"width 0.3s ease" }} />
                </div>
                <div style={{ fontSize:12.5, color:"#9CA3AF" }}>{Math.round(matchProgress)}% completado</div>
              </Card>
            )}

            {matched && (
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                <div style={{ textAlign:"center", marginBottom:8 }}>
                  <div style={{ fontSize:32, marginBottom:10 }}>🎯</div>
                  <h2 style={{ fontSize:26, fontWeight:700, letterSpacing:"-1px", marginBottom:6 }}>Tu match está listo</h2>
                  <p style={{ fontSize:14.5, color:"#9CA3AF" }}>Encontramos al experto ideal para tu caso. Solo uno.</p>
                </div>

                {/* Match card */}
                <Card style={{ padding:28, border:"2px solid #0A0A0A", boxShadow:"0 8px 32px rgba(0,0,0,0.1)" }}>
                  <div style={{ display:"flex", gap:16, alignItems:"flex-start", marginBottom:20 }}>
                    <div style={{ width:56, height:56, borderRadius:14, background:TIERS[suggestedTier].bg, border:`2px solid ${TIERS[suggestedTier].border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:800, color:TIERS[suggestedTier].color, flexShrink:0 }}>VR</div>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6 }}>
                        <span style={{ fontSize:18, fontWeight:700 }}>Valentina Ríos</span>
                        <TierBadge tier={suggestedTier} />
                      </div>
                      <div style={{ fontSize:14, color:"#555", marginBottom:4 }}>AI Sales Systems · Bogotá, Colombia</div>
                      <div style={{ fontSize:13.5, color:"#9CA3AF" }}>⭐ 4.98 · 34 proyectos · Responde en {'<'} 2h</div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:20, fontWeight:800, letterSpacing:"-0.8px" }}>$120/hr</div>
                      <div style={{ fontSize:12, color:"#22C55E", fontWeight:600, marginTop:2 }}>● Disponible</div>
                    </div>
                  </div>

                  {/* Why this match */}
                  <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:10, padding:"14px 16px", marginBottom:20 }}>
                    <div style={{ fontSize:11.5, fontWeight:700, color:"#9CA3AF", marginBottom:8, textTransform:"uppercase", letterSpacing:"0.06em" }}>Por qué es tu match</div>
                    <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                      {[`Especializada en ${data.area||"ventas con IA"} con 34 proyectos similares`,`Disponible inmediatamente — responde en menos de 2 horas`,`Su perfil encaja con tu tamaño de empresa (${data.size||"equipo pequeño"})`,`Presupuesto compatible con el tier ${TIERS[suggestedTier].label}`].map((reason,i)=>(
                        <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                          <span style={{ color:"#15803D", fontWeight:700, flexShrink:0 }}>✓</span>
                          <span style={{ fontSize:13.5, color:"#374151" }}>{reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display:"flex", gap:10 }}>
                    <Btn onClick={onComplete} variant="dark" full>Contactar a Valentina →</Btn>
                    <Btn onClick={()=>setMatched(false)||setMatching(false)||setStep(1)} variant="outline" full>Ver otro experto</Btn>
                  </div>
                </Card>

                <div style={{ textAlign:"center", fontSize:13, color:"#9CA3AF" }}>
                  🔒 Pagas solo cuando apruebas cada hito. Dinero seguro en escrow.
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("onboarding");

  return (
    <div style={{ fontFamily:"'Inter', system-ui, sans-serif", background:"#FAFAFA", color:"#0A0A0A", minHeight:"100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:0.4} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#FAFAFA} ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:50, background:"rgba(250,250,250,0.94)", backdropFilter:"blur(16px)", borderBottom:"1px solid #F0F0F0", padding:"0 32px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:27, height:27, background:"#0A0A0A", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:13, fontWeight:800 }}>N</span>
            </div>
            <span style={{ fontWeight:700, fontSize:15, letterSpacing:"-0.3px" }}>NexusAI</span>
          </div>

          {/* Toggle */}
          <div style={{ display:"flex", background:"#F4F4F5", borderRadius:8, padding:3, gap:2 }}>
            {[["onboarding","Onboarding empresa"],["profile","Perfil experto"]].map(([v,l])=>(
              <button key={v} onClick={()=>setView(v)} style={{ background: view===v?"#fff":"transparent", border: view===v?"1px solid #E5E7EB":"1px solid transparent", borderRadius:6, padding:"4px 14px", fontSize:12, fontWeight: view===v?650:500, cursor:"pointer", fontFamily:"inherit", color: view===v?"#0A0A0A":"#888", boxShadow: view===v?"0 1px 3px rgba(0,0,0,0.07)":"none", transition:"all 0.15s" }}>{l}</button>
            ))}
          </div>
        </div>

        <div style={{ display:"flex", gap:8 }}>
          <button style={{ background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB", padding:"7px 16px", borderRadius:7, fontSize:13, fontWeight:550, cursor:"pointer", fontFamily:"inherit" }}>Iniciar sesión</button>
          <button onClick={()=>setView("onboarding")} style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"7px 16px", borderRadius:7, fontSize:13, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Publicar proyecto</button>
        </div>
      </nav>

      {/* CONTENT */}
      <div key={view} style={{ animation:"fadeIn 0.25s ease" }}>
        {view==="onboarding" && <OnboardingFlow onComplete={()=>setView("profile")} />}
        {view==="profile"    && <ExpertProfile onHire={()=>setView("onboarding")} />}
      </div>
    </div>
  );
}
