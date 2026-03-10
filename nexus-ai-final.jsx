import { useState, useEffect, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const TIERS = {
  spark: { label: "Spark", color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", desc: "Juniors supervisados · Proyectos simples · Precio accesible" },
  pro:   { label: "Pro",   color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE", desc: "Expertos con track record · Calidad consistente · Precio medio" },
  elite: { label: "Elite", color: "#9333EA", bg: "#FAF5FF", border: "#E9D5FF", desc: "Top 3% · Proyectos complejos · Resultados garantizados" },
};

const EXPERTS = [
  { id:1, name:"Valentina Ríos",    role:"AI Sales Systems",     specialty:"Automatización de embudos y CRM con IA predictiva",           tags:["CRM AI","Lead Scoring","Sales Automation"], rating:4.98, projects:34, rate:"$120/hr", tier:"elite", avatar:"VR", certs:["Platzi","DeepLearning.AI"], available:true  },
  { id:2, name:"Mateo Herrera",     role:"AI Content & UGC",     specialty:"Contenido escalable, UGC para TikTok e IA generativa",         tags:["UGC","TikTok AI","GPT Workflows"],          rating:4.81, projects:18, rate:"$35/hr",  tier:"spark", avatar:"MH", certs:["Coderhouse"],              available:true  },
  { id:3, name:"Luciana Vega",      role:"AI Marketing",         specialty:"Campañas hiperpersonalizadas con modelos predictivos",          tags:["Predictive","Ad AI","Email AI"],            rating:4.97, projects:28, rate:"$110/hr", tier:"elite", avatar:"LV", certs:["Henry","Google AI"],        available:false },
  { id:4, name:"Andrés Mora",       role:"AI Operations",        specialty:"Automatización de procesos internos end-to-end",               tags:["Make.com","Zapier AI","Workflows"],          rating:4.93, projects:42, rate:"$100/hr", tier:"pro",   avatar:"AM", certs:["Platzi","Microsoft AI"],    available:true  },
  { id:5, name:"Daniela Cruz",      role:"AI Customer Experience",specialty:"Agentes de IA y chatbots para atención al cliente",           tags:["RAG","Voice AI","Support AI"],              rating:4.99, projects:19, rate:"$130/hr", tier:"elite", avatar:"DC", certs:["DeepLearning.AI","Anthropic"],available:true},
  { id:6, name:"Camilo Restre",     role:"AI Content & Video",   specialty:"Videos cortos, reels y UGC con herramientas de IA",            tags:["CapCut AI","Runway","Social AI"],           rating:4.74, projects:11, rate:"$28/hr",  tier:"spark", avatar:"CR", certs:["Platzi"],                  available:true  },
  { id:7, name:"NovaMind Agency",   role:"Full-Stack AI Agency",  specialty:"Transformación digital completa con IA para empresas",        tags:["Strategy","Implementation","Training"],     rating:4.96, projects:87, rate:"Desde $5k",tier:"elite", avatar:"NM", certs:["AWS AI","OpenAI"],          available:true  },
  { id:8, name:"Sara Jiménez",      role:"AI Social Media",      specialty:"Estrategia de contenido y automatización para redes sociales", tags:["Hootsuite AI","Meta AI","Canva AI"],        rating:4.85, projects:23, rate:"$55/hr",  tier:"pro",   avatar:"SJ", certs:["Google AI","Coderhouse"],   available:true  },
  { id:9, name:"Felipe Torres",     role:"AI Email & Outreach",  specialty:"Secuencias de email automatizadas con IA para ventas",        tags:["Clay","Apollo AI","Instantly"],             rating:4.79, projects:15, rate:"$45/hr",  tier:"pro",   avatar:"FT", certs:["HubSpot","Platzi"],         available:false },
];

const LOGOS = ["Rappi","Bancolombia","Falabella","Nubank","MercadoLibre","Despegar","Frubana","LaHaus","Addi","Siigo"];

const HOW_STEPS = [
  { n:"01", title:"Describe tu problema", body:"Cuéntanos qué proceso quieres transformar. Sin tecnicismos, sin formularios largos." },
  { n:"02", title:"Elige tu tier",        body:"Según tu presupuesto y complejidad, el sistema te recomienda Spark, Pro o Elite." },
  { n:"03", title:"Una recomendación",    body:"No recibes 50 perfiles. Recibes exactamente la persona correcta, con justificación." },
  { n:"04", title:"Resultados medibles",  body:"El experto trabaja contigo hasta ver impacto real. Pagos liberados por hitos." },
];

const TIER_DETAILS = [
  { key:"spark", title:"Spark", price:"Desde $50", icon:"◆", who:"Emprendedores y pymes", best:"UGC, redes sociales, automatizaciones básicas, contenido con IA", speed:"3–7 días", note:"Supervisados por mentores Pro y Elite" },
  { key:"pro",   title:"Pro",   price:"Desde $500", icon:"◈", who:"Empresas en crecimiento", best:"Marketing, operaciones, email automation, integraciones", speed:"1–3 días", note:"Track record verificado en plataforma" },
  { key:"elite", title:"Elite", price:"Desde $5,000", icon:"◉", who:"Empresas medianas y grandes", best:"Transformación de procesos, sistemas complejos, agencias", speed:"< 24 horas", note:"Top 3% — garantía de resultados" },
];

// ─── HOOKS ───────────────────────────────────────────────────────────────────

function useAnimateIn(delay = 0) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return { ref, style: { opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(18px)", transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms` } };
}

// ─── SMALL COMPONENTS ────────────────────────────────────────────────────────

function TierBadge({ tier }) {
  const t = TIERS[tier];
  return <span style={{ background: t.bg, color: t.color, border: `1px solid ${t.border}`, padding: "2px 9px", borderRadius: 5, fontSize: 11, fontWeight: 700, letterSpacing: "0.02em" }}>{t.label}</span>;
}

function Avatar({ initials, tier }) {
  const colors = { spark:"#16A34A", pro:"#2563EB", elite:"#9333EA" };
  const bgs    = { spark:"#F0FDF4", pro:"#EFF6FF", elite:"#FAF5FF" };
  return (
    <div style={{ width:44, height:44, borderRadius:11, background:bgs[tier], border:`1.5px solid`, borderColor: tier==="spark"?"#BBF7D0":tier==="pro"?"#BFDBFE":"#E9D5FF", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:colors[tier], flexShrink:0 }}>
      {initials}
    </div>
  );
}

function Tag({ children }) {
  return <span style={{ background:"#F4F4F5", color:"#52525B", padding:"3px 9px", borderRadius:5, fontSize:11.5, fontWeight:500 }}>{children}</span>;
}

function Cert({ children }) {
  return <span style={{ background:"#EFF6FF", color:"#2563EB", border:"1px solid #DBEAFE", padding:"2px 8px", borderRadius:4, fontSize:10.5, fontWeight:600 }}>{children}</span>;
}

// ─── EXPERT CARD ─────────────────────────────────────────────────────────────

function ExpertCard({ e, delay=0, onSelect }) {
  const [hov, setHov] = useState(false);
  const anim = useAnimateIn(delay);
  return (
    <div {...anim} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      onClick={()=>onSelect(e)}
      style={{ background:"#fff", border:"1px solid", borderColor: hov?"#D1D5DB":"#E5E7EB", borderRadius:14, padding:24, cursor:"pointer", transition:"all 0.18s", boxShadow: hov?"0 8px 28px rgba(0,0,0,0.09)":"0 1px 4px rgba(0,0,0,0.04)", transform: hov?"translateY(-2px)":"none" }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <Avatar initials={e.avatar} tier={e.tier} />
          <div>
            <div style={{ fontSize:14.5, fontWeight:650, color:"#111", letterSpacing:"-0.2px" }}>{e.name}</div>
            <div style={{ fontSize:12, color:"#888", marginTop:1 }}>{e.role}</div>
          </div>
        </div>
        <TierBadge tier={e.tier} />
      </div>
      <p style={{ fontSize:13.5, color:"#555", lineHeight:1.6, marginBottom:14 }}>{e.specialty}</p>
      <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:13 }}>
        {e.tags.map(t=><Tag key={t}>{t}</Tag>)}
      </div>
      <div style={{ display:"flex", gap:5, marginBottom:18 }}>
        {e.certs.map(c=><Cert key={c}>{c}</Cert>)}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingTop:14, borderTop:"1px solid #F3F4F6" }}>
        <div style={{ display:"flex", gap:20 }}>
          <div>
            <div style={{ fontSize:13, fontWeight:650 }}>⭐ {e.rating}</div>
            <div style={{ fontSize:11, color:"#AAA", marginTop:1 }}>{e.projects} proyectos</div>
          </div>
          <div>
            <div style={{ fontSize:13, fontWeight:650 }}>{e.rate}</div>
            <div style={{ fontSize:11, marginTop:1 }}>
              <span style={{ display:"inline-block", width:6, height:6, borderRadius:"50%", background: e.available?"#22C55E":"#D1D5DB", marginRight:4, verticalAlign:"middle" }} />
              <span style={{ color: e.available?"#16A34A":"#9CA3AF" }}>{e.available?"Disponible":"Ocupado"}</span>
            </div>
          </div>
        </div>
        <button style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"7px 16px", borderRadius:7, fontSize:12.5, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
          Ver perfil
        </button>
      </div>
    </div>
  );
}

// ─── EXPERT MODAL ────────────────────────────────────────────────────────────

function ExpertModal({ expert, onClose }) {
  const [tab, setTab] = useState("perfil");
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  if (!expert) return null;
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(6px)", animation:"fadeIn 0.2s ease" }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:20, width:"100%", maxWidth:560, maxHeight:"88vh", overflowY:"auto", boxShadow:"0 32px 80px rgba(0,0,0,0.18)", animation:"slideUp 0.25s ease" }}>
        {/* Header */}
        <div style={{ padding:"28px 28px 0" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
            <div style={{ display:"flex", gap:14, alignItems:"center" }}>
              <Avatar initials={expert.avatar} tier={expert.tier} />
              <div>
                <div style={{ fontSize:18, fontWeight:700, letterSpacing:"-0.5px" }}>{expert.name}</div>
                <div style={{ fontSize:13, color:"#888", marginTop:2 }}>{expert.role}</div>
              </div>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <TierBadge tier={expert.tier} />
              <button onClick={onClose} style={{ background:"#F4F4F5", border:"none", width:30, height:30, borderRadius:7, cursor:"pointer", fontSize:15, color:"#666", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
            </div>
          </div>
          {/* Tabs */}
          <div style={{ display:"flex", gap:4, borderBottom:"1px solid #F0F0F0", paddingBottom:0 }}>
            {["perfil","proyectos","reseñas"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{ background:"none", border:"none", borderBottom: tab===t?"2px solid #0A0A0A":"2px solid transparent", padding:"8px 14px 10px", fontSize:13.5, fontWeight: tab===t?650:500, color: tab===t?"#0A0A0A":"#888", cursor:"pointer", fontFamily:"inherit", textTransform:"capitalize", transition:"color 0.15s" }}>{t}</button>
            ))}
          </div>
        </div>
        {/* Body */}
        <div style={{ padding:28 }}>
          {tab==="perfil" && (
            <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <p style={{ fontSize:14.5, color:"#444", lineHeight:1.7 }}>{expert.specialty}. Especialista en implementar soluciones de IA que generan resultados medibles en el corto plazo.</p>
              <div>
                <div style={{ fontSize:12, fontWeight:700, color:"#888", letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:8 }}>Especialidades</div>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>{expert.tags.map(t=><Tag key={t}>{t}</Tag>)}</div>
              </div>
              <div>
                <div style={{ fontSize:12, fontWeight:700, color:"#888", letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:8 }}>Certificaciones</div>
                <div style={{ display:"flex", gap:6 }}>{expert.certs.map(c=><Cert key={c}>{c}</Cert>)}</div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
                {[["⭐ "+expert.rating,"Calificación"],["📁 "+expert.projects,"Proyectos"],[expert.rate,"Tarifa"]].map(([v,l])=>(
                  <div key={l} style={{ background:"#FAFAFA", border:"1px solid #F0F0F0", borderRadius:10, padding:"14px 16px" }}>
                    <div style={{ fontSize:16, fontWeight:700, letterSpacing:"-0.4px" }}>{v}</div>
                    <div style={{ fontSize:12, color:"#888", marginTop:2 }}>{l}</div>
                  </div>
                ))}
              </div>
              <button style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"13px", borderRadius:9, fontSize:14, fontWeight:650, cursor:"pointer", fontFamily:"inherit", width:"100%" }}>
                Contactar a {expert.name.split(" ")[0]} →
              </button>
            </div>
          )}
          {tab==="proyectos" && (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {["Automatización de pipeline de ventas","Sistema de contenido con IA para e-commerce","Chatbot de soporte con RAG"].slice(0,expert.projects>20?3:2).map((p,i)=>(
                <div key={i} style={{ background:"#FAFAFA", border:"1px solid #F0F0F0", borderRadius:10, padding:"16px" }}>
                  <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>{p}</div>
                  <div style={{ fontSize:12.5, color:"#888" }}>Completado · {["2 sem","3 sem","1 mes"][i]} · ⭐ {(expert.rating - i*0.02).toFixed(2)}</div>
                </div>
              ))}
              <div style={{ textAlign:"center", fontSize:13, color:"#AAA", paddingTop:8 }}>+{expert.projects-3} proyectos más</div>
            </div>
          )}
          {tab==="reseñas" && (
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              {[["Excelente trabajo, entregó antes de tiempo y superó expectativas.","Carlos M. · CEO, Startup"],["Muy profesional, explicó todo el proceso con claridad.","Ana L. · Marketing Manager"]].map(([text,author],i)=>(
                <div key={i} style={{ background:"#FAFAFA", border:"1px solid #F0F0F0", borderRadius:10, padding:18 }}>
                  <div style={{ fontSize:13.5, color:"#333", lineHeight:1.7, marginBottom:10 }}>"{text}"</div>
                  <div style={{ fontSize:12, color:"#888", fontWeight:600 }}>— {author}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PROJECT MODAL ───────────────────────────────────────────────────────────

function ProjectModal({ onClose }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({ area:"", budget:"", desc:"", name:"", email:"" });
  const [done, setDone] = useState(false);
  useEffect(() => { document.body.style.overflow="hidden"; return ()=>{ document.body.style.overflow=""; }; }, []);

  const suggestedTier = data.budget === "menos200" ? "spark" : data.budget === "200-2000" ? "pro" : data.budget ? "elite" : null;

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(6px)", animation:"fadeIn 0.2s ease" }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:20, width:"100%", maxWidth:480, boxShadow:"0 32px 80px rgba(0,0,0,0.18)", animation:"slideUp 0.25s ease", overflow:"hidden" }}>
        {!done ? (
          <>
            <div style={{ padding:"28px 28px 0" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
                <div>
                  <div style={{ fontSize:11.5, fontWeight:700, color:"#888", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:5 }}>Paso {step} de 3</div>
                  <h3 style={{ fontSize:21, fontWeight:700, letterSpacing:"-0.7px" }}>
                    {step===1?"Cuéntanos tu caso":step===2?"¿Cuál es tu presupuesto?":"Datos de contacto"}
                  </h3>
                </div>
                <button onClick={onClose} style={{ background:"#F4F4F5", border:"none", width:30, height:30, borderRadius:7, cursor:"pointer", fontSize:15, color:"#666", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
              </div>
              {/* Progress */}
              <div style={{ height:3, background:"#F0F0F0", borderRadius:2, marginBottom:24 }}>
                <div style={{ width:`${(step/3)*100}%`, height:"100%", background:"#0A0A0A", borderRadius:2, transition:"width 0.35s ease" }} />
              </div>
            </div>
            <div style={{ padding:"0 28px 28px", display:"flex", flexDirection:"column", gap:14 }}>
              {step===1 && <>
                <div>
                  <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:6 }}>Área de implementación</label>
                  <select value={data.area} onChange={e=>setData({...data,area:e.target.value})} style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E5E5", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", color: data.area?"#0A0A0A":"#9CA3AF", outline:"none" }}>
                    <option value="">Selecciona una especialidad</option>
                    <option>Ventas con IA</option><option>Marketing con IA</option><option>Contenido y UGC</option><option>Operaciones internas</option><option>Atención al cliente</option><option>Redes sociales</option><option>Email automation</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:6 }}>Describe tu problema</label>
                  <textarea value={data.desc} onChange={e=>setData({...data,desc:e.target.value})} rows={4} placeholder="Ej: Quiero hacer videos UGC para TikTok de mis productos pero no sé cómo usar IA para hacerlos rápido..." style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E5E5", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", resize:"none", outline:"none", color:"#0A0A0A", lineHeight:1.6 }} />
                </div>
                <button disabled={!data.area||!data.desc} onClick={()=>setStep(2)} style={{ background: data.area&&data.desc?"#0A0A0A":"#F0F0F0", color: data.area&&data.desc?"#fff":"#AAA", border:"none", padding:"12px", borderRadius:9, fontSize:14, fontWeight:650, cursor: data.area&&data.desc?"pointer":"not-allowed", fontFamily:"inherit", transition:"all 0.15s" }}>Continuar →</button>
              </>}

              {step===2 && <>
                <p style={{ fontSize:13.5, color:"#666", marginTop:-4, marginBottom:4 }}>Según tu presupuesto te recomendamos el tier más adecuado.</p>
                {[
                  ["menos200","Menos de $200","Tier Spark — Juniors supervisados","spark"],
                  ["200-2000","$200 – $2,000","Tier Pro — Expertos verificados","pro"],
                  ["mas2000","Más de $2,000","Tier Elite — Top 3% del mercado","elite"],
                ].map(([val,label,sub,tier])=>(
                  <div key={val} onClick={()=>setData({...data,budget:val})} style={{ border:"1.5px solid", borderColor: data.budget===val ? TIERS[tier].color : "#E5E5E5", borderRadius:10, padding:"14px 16px", cursor:"pointer", background: data.budget===val ? TIERS[tier].bg : "#fff", transition:"all 0.15s" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <div>
                        <div style={{ fontSize:14, fontWeight:650, color:"#0A0A0A" }}>{label}</div>
                        <div style={{ fontSize:12.5, color: data.budget===val ? TIERS[tier].color : "#888", marginTop:2, fontWeight: data.budget===val?600:400 }}>{sub}</div>
                      </div>
                      <div style={{ width:18, height:18, borderRadius:"50%", border:`2px solid`, borderColor: data.budget===val?TIERS[tier].color:"#D1D5DB", background: data.budget===val?TIERS[tier].color:"transparent", transition:"all 0.15s" }} />
                    </div>
                  </div>
                ))}
                <div style={{ display:"flex", gap:10 }}>
                  <button onClick={()=>setStep(1)} style={{ flex:1, background:"transparent", border:"1px solid #E5E5E5", padding:"11px", borderRadius:9, fontSize:13.5, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>← Volver</button>
                  <button disabled={!data.budget} onClick={()=>setStep(3)} style={{ flex:2, background: data.budget?"#0A0A0A":"#F0F0F0", color: data.budget?"#fff":"#AAA", border:"none", padding:"11px", borderRadius:9, fontSize:13.5, fontWeight:650, cursor: data.budget?"pointer":"not-allowed", fontFamily:"inherit" }}>Continuar →</button>
                </div>
              </>}

              {step===3 && <>
                <div>
                  <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:6 }}>Nombre y empresa</label>
                  <input value={data.name} onChange={e=>setData({...data,name:e.target.value})} placeholder="Carlos García · MiEmpresa" style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E5E5", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
                </div>
                <div>
                  <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:6 }}>Correo de contacto</label>
                  <input value={data.email} onChange={e=>setData({...data,email:e.target.value})} type="email" placeholder="carlos@empresa.com" style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E5E5", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
                </div>
                {suggestedTier && (
                  <div style={{ background: TIERS[suggestedTier].bg, border:`1px solid ${TIERS[suggestedTier].border}`, borderRadius:9, padding:"12px 14px", fontSize:13, color: TIERS[suggestedTier].color, fontWeight:600 }}>
                    ✓ Te conectaremos con un experto <strong>{TIERS[suggestedTier].label}</strong> en menos de 24 horas.
                  </div>
                )}
                <div style={{ display:"flex", gap:10 }}>
                  <button onClick={()=>setStep(2)} style={{ flex:1, background:"transparent", border:"1px solid #E5E5E5", padding:"11px", borderRadius:9, fontSize:13.5, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>← Volver</button>
                  <button disabled={!data.name||!data.email} onClick={()=>setDone(true)} style={{ flex:2, background: data.name&&data.email?"#0A0A0A":"#F0F0F0", color: data.name&&data.email?"#fff":"#AAA", border:"none", padding:"11px", borderRadius:9, fontSize:13.5, fontWeight:650, cursor: data.name&&data.email?"pointer":"not-allowed", fontFamily:"inherit" }}>Encontrar mi experto →</button>
                </div>
              </>}
            </div>
          </>
        ) : (
          <div style={{ padding:48, textAlign:"center" }}>
            <div style={{ fontSize:44, marginBottom:16 }}>✓</div>
            <h3 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", marginBottom:10 }}>¡Listo, {data.name.split(" ")[0]}!</h3>
            <p style={{ fontSize:14.5, color:"#666", lineHeight:1.7, marginBottom:24 }}>Analizamos tu caso y te enviamos la recomendación exacta en menos de 24 horas. Sin spam, sin catálogos.</p>
            <button onClick={onClose} style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"12px 28px", borderRadius:9, fontSize:14, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Cerrar</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PAGES ───────────────────────────────────────────────────────────────────

function HomePage({ onProject, onExpertSelect }) {
  const h1 = useAnimateIn(0);
  const h2 = useAnimateIn(120);
  const h3 = useAnimateIn(240);
  const h4 = useAnimateIn(360);
  const [activeTab, setActiveTab] = useState("Todos");
  const tabs = ["Todos","Spark","Pro","Elite","Agencias"];

  const filtered = activeTab==="Todos" ? EXPERTS
    : activeTab==="Agencias" ? EXPERTS.filter(e=>e.role.includes("Agency"))
    : EXPERTS.filter(e=>e.tier===activeTab.toLowerCase());

  return (
    <>
      {/* HERO */}
      <section style={{ maxWidth:1080, margin:"0 auto", padding:"88px 32px 72px", display:"grid", gridTemplateColumns:"1fr 400px", gap:64, alignItems:"center" }}>
        <div>
          <div {...h1} style={{ ...h1.style, display:"inline-flex", alignItems:"center", gap:8, background:"#fff", border:"1px solid #E5E7EB", borderRadius:20, padding:"5px 14px 5px 8px", marginBottom:26, boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
            <span style={{ background:"#DCFCE7", color:"#15803D", fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10 }}>NUEVO</span>
            <span style={{ fontSize:12.5, color:"#555", fontWeight:500 }}>Matching inteligente disponible</span>
          </div>
          <h1 {...h2} style={{ ...h2.style, fontSize:56, fontWeight:700, lineHeight:1.07, letterSpacing:"-2.5px", marginBottom:20, color:"#0A0A0A", fontFamily:"'Instrument Serif', Georgia, serif" }}>
            Implementa IA en<br/>tu empresa con<br/><em style={{ fontStyle:"italic" }}>expertos reales</em>
          </h1>
          <p {...h3} style={{ ...h3.style, fontSize:16.5, color:"#666", lineHeight:1.75, marginBottom:32, maxWidth:420 }}>
            Desde videos UGC para TikTok hasta transformación completa de procesos. Tres tiers según tu presupuesto y necesidad.
          </p>
          <div {...h4} style={{ ...h4.style, display:"flex", gap:10 }}>
            <button onClick={onProject} style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"12px 26px", borderRadius:8, fontSize:14, fontWeight:650, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>
              Publicar proyecto
            </button>
            <button style={{ background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB", padding:"12px 26px", borderRadius:8, fontSize:14, fontWeight:550, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>
              Ver cómo funciona
            </button>
          </div>
          <div style={{ display:"flex", gap:28, marginTop:40 }}>
            {[["340+","Expertos activos"],["97%","Tasa de éxito"],["2.4k","Empresas"]].map(([v,l])=>(
              <div key={l}>
                <div style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.6px", color:"#0A0A0A" }}>{v}</div>
                <div style={{ fontSize:12, color:"#9CA3AF", marginTop:1 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Live card */}
        <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:18, padding:24, boxShadow:"0 4px 20px rgba(0,0,0,0.06)", animation:"slideUp 0.5s ease 0.3s both" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <span style={{ fontSize:13, fontWeight:650 }}>Expertos disponibles</span>
            <span style={{ background:"#DCFCE7", color:"#15803D", fontSize:11.5, fontWeight:700, padding:"3px 10px", borderRadius:20, display:"flex", alignItems:"center", gap:5 }}>
              <span style={{ width:6, height:6, background:"#22C55E", borderRadius:"50%", display:"inline-block" }} /> En vivo
            </span>
          </div>
          {EXPERTS.filter(e=>e.available).slice(0,4).map((e,i)=>(
            <div key={e.id} onClick={()=>onExpertSelect(e)} style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 0", borderBottom: i<3?"1px solid #F9FAFB":"none", cursor:"pointer" }}>
              <Avatar initials={e.avatar} tier={e.tier} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13.5, fontWeight:600 }}>{e.name}</div>
                <div style={{ fontSize:12, color:"#9CA3AF", marginTop:1 }}>{e.role}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <TierBadge tier={e.tier} />
                <div style={{ fontSize:12, color:"#666", marginTop:4 }}>{e.rate}</div>
              </div>
            </div>
          ))}
          <button onClick={onProject} style={{ width:"100%", marginTop:16, background:"#0A0A0A", color:"#fff", border:"none", padding:"11px", borderRadius:8, fontSize:13.5, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>
            Publicar mi proyecto →
          </button>
        </div>
      </section>

      {/* LOGOS */}
      <div style={{ borderTop:"1px solid #F0F0F0", borderBottom:"1px solid #F0F0F0", padding:"18px 0", background:"#fff", overflow:"hidden" }}>
        <p style={{ textAlign:"center", fontSize:11, fontWeight:700, color:"#C4C4C4", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:14 }}>Empresas que confían en NexusAI</p>
        <div style={{ overflow:"hidden" }}>
          <div style={{ display:"flex", gap:10, animation:"marquee 22s linear infinite", width:"max-content" }}>
            {[...LOGOS,...LOGOS].map((l,i)=>(
              <span key={i} style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:7, padding:"7px 18px", fontSize:13, fontWeight:600, color:"#9CA3AF", whiteSpace:"nowrap" }}>{l}</span>
            ))}
          </div>
        </div>
      </div>

      {/* TIERS */}
      <section style={{ maxWidth:1080, margin:"0 auto", padding:"80px 32px" }}>
        <div style={{ textAlign:"center", marginBottom:48 }}>
          <p style={{ fontSize:11.5, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10 }}>Tres niveles, un solo lugar</p>
          <h2 style={{ fontSize:38, fontWeight:700, letterSpacing:"-1.8px", color:"#0A0A0A" }}>Encuentra el experto correcto<br/>para tu presupuesto</h2>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
          {TIER_DETAILS.map((t,i)=>(
            <div key={t.key} style={{ background:"#fff", border:"1.5px solid", borderColor: i===2?"#0A0A0A":"#E5E7EB", borderRadius:16, padding:28, position:"relative", boxShadow: i===2?"0 4px 20px rgba(0,0,0,0.08)":"none" }}>
              {i===2 && <div style={{ position:"absolute", top:-1, left:"50%", transform:"translateX(-50%)", background:"#0A0A0A", color:"#fff", fontSize:11, fontWeight:700, padding:"3px 14px", borderRadius:"0 0 8px 8px", letterSpacing:"0.05em" }}>MÁS POPULAR</div>}
              <div style={{ marginBottom:16 }}>
                <TierBadge tier={t.key} />
              </div>
              <div style={{ fontSize:26, fontWeight:700, letterSpacing:"-1px", marginBottom:4 }}>{t.price}</div>
              <p style={{ fontSize:13, color:"#9CA3AF", marginBottom:20 }}>{t.who}</p>
              <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:24 }}>
                {[["Ideal para",t.best],["Tiempo de respuesta",t.speed],["Garantía",t.note]].map(([k,v])=>(
                  <div key={k} style={{ fontSize:13 }}>
                    <span style={{ color:"#9CA3AF" }}>{k}: </span>
                    <span style={{ color:"#374151", fontWeight:500 }}>{v}</span>
                  </div>
                ))}
              </div>
              <button onClick={onProject} style={{ width:"100%", background: i===2?"#0A0A0A":"transparent", color: i===2?"#fff":"#0A0A0A", border:"1.5px solid", borderColor: i===2?"#0A0A0A":"#E5E7EB", padding:"11px", borderRadius:8, fontSize:13.5, fontWeight:650, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>
                Publicar proyecto {t.title}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ background:"#fff", borderTop:"1px solid #F0F0F0", borderBottom:"1px solid #F0F0F0", padding:"80px 0" }}>
        <div style={{ maxWidth:1080, margin:"0 auto", padding:"0 32px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"center" }}>
          <div>
            <p style={{ fontSize:11.5, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:12 }}>El proceso</p>
            <h2 style={{ fontSize:38, fontWeight:700, letterSpacing:"-1.8px", lineHeight:1.1, marginBottom:14, fontFamily:"'Instrument Serif', Georgia, serif" }}>
              Una recomendación.<br/><em>La persona correcta.</em>
            </h2>
            <p style={{ fontSize:15, color:"#666", lineHeight:1.75, marginBottom:32 }}>No catálogos, no búsqueda, no adivinanzas. Analizamos tu caso y te enviamos exactamente quién necesitas.</p>
            <button onClick={onProject} style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"11px 24px", borderRadius:8, fontSize:13.5, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Comenzar ahora</button>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:0, background:"#FAFAFA", border:"1px solid #F0F0F0", borderRadius:14, overflow:"hidden" }}>
            {HOW_STEPS.map((s,i)=>(
              <div key={s.n} style={{ display:"flex", gap:16, padding:"20px 24px", borderBottom: i<3?"1px solid #F0F0F0":"none", alignItems:"flex-start" }}>
                <div style={{ width:30, height:30, borderRadius:8, background:"#0A0A0A", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, flexShrink:0 }}>{s.n}</div>
                <div>
                  <div style={{ fontSize:14, fontWeight:650, marginBottom:3, color:"#0A0A0A" }}>{s.title}</div>
                  <div style={{ fontSize:13, color:"#888", lineHeight:1.6 }}>{s.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERTS GRID */}
      <section style={{ maxWidth:1080, margin:"0 auto", padding:"80px 32px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:28 }}>
          <div>
            <p style={{ fontSize:11.5, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:8 }}>Expertos verificados</p>
            <h2 style={{ fontSize:34, fontWeight:700, letterSpacing:"-1.5px" }}>Encuentra tu experto</h2>
          </div>
          <div style={{ display:"flex", gap:6 }}>
            {tabs.map(t=>(
              <button key={t} onClick={()=>setActiveTab(t)} style={{ background: activeTab===t?"#0A0A0A":"transparent", color: activeTab===t?"#fff":"#888", border:"1px solid", borderColor: activeTab===t?"#0A0A0A":"#E5E7EB", padding:"7px 16px", borderRadius:7, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>{t}</button>
            ))}
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
          {filtered.map((e,i)=><ExpertCard key={e.id} e={e} delay={i*60} onSelect={onExpertSelect} />)}
        </div>
      </section>

      {/* DUAL CTA */}
      <section style={{ maxWidth:1080, margin:"0 auto", padding:"0 32px 88px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
          <div style={{ background:"#0A0A0A", borderRadius:18, padding:44, position:"relative", overflow:"hidden" }}>
            <p style={{ fontSize:11, fontWeight:700, color:"#555", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:12 }}>Para empresas</p>
            <h3 style={{ fontSize:26, fontWeight:700, color:"#fff", letterSpacing:"-0.8px", lineHeight:1.2, marginBottom:12 }}>Implementa IA sin contratar un equipo interno</h3>
            <p style={{ fontSize:14, color:"#888", lineHeight:1.7, marginBottom:24 }}>Desde $50 hasta proyectos enterprise. El experto correcto para cada etapa.</p>
            <button onClick={onProject} style={{ background:"#fff", color:"#0A0A0A", border:"none", padding:"11px 22px", borderRadius:8, fontSize:13.5, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Publicar proyecto →</button>
          </div>
          <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:18, padding:44 }}>
            <p style={{ fontSize:11, fontWeight:700, color:"#9333EA", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:12 }}>Para expertos</p>
            <h3 style={{ fontSize:26, fontWeight:700, letterSpacing:"-0.8px", lineHeight:1.2, marginBottom:12 }}>¿Implementas IA en negocios?</h3>
            <p style={{ fontSize:14, color:"#666", lineHeight:1.7, marginBottom:20 }}>Únete como Spark, Pro o Elite. Accede a clientes verificados sin buscarlos tú.</p>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:24 }}>
              {["Sin buscar clientes","Proyectos reales","Badge verificado"].map(f=>(
                <span key={f} style={{ background:"#F4F4F5", color:"#374151", padding:"4px 12px", borderRadius:6, fontSize:12.5, fontWeight:500 }}>✓ {f}</span>
              ))}
            </div>
            <button style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"11px 22px", borderRadius:8, fontSize:13.5, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Aplicar como experto</button>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── EXPERTS PAGE ─────────────────────────────────────────────────────────────

function ExpertsPage({ onExpertSelect }) {
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("todos");
  const filtered = EXPERTS.filter(e =>
    (tier==="todos" || e.tier===tier) &&
    (e.name.toLowerCase().includes(search.toLowerCase()) || e.role.toLowerCase().includes(search.toLowerCase()) || e.tags.some(t=>t.toLowerCase().includes(search.toLowerCase())))
  );
  return (
    <div style={{ maxWidth:1080, margin:"0 auto", padding:"56px 32px" }}>
      <div style={{ marginBottom:40 }}>
        <h1 style={{ fontSize:40, fontWeight:700, letterSpacing:"-1.8px", marginBottom:10 }}>Todos los expertos</h1>
        <p style={{ fontSize:15, color:"#666" }}>Cada experto pasa por un proceso riguroso de verificación antes de ser aceptado.</p>
      </div>
      {/* Filters */}
      <div style={{ display:"flex", gap:12, marginBottom:32, flexWrap:"wrap" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nombre, rol o habilidad..." style={{ flex:1, minWidth:200, background:"#fff", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
        <div style={{ display:"flex", gap:6 }}>
          {["todos","spark","pro","elite"].map(t=>(
            <button key={t} onClick={()=>setTier(t)} style={{ background: tier===t?"#0A0A0A":"transparent", color: tier===t?"#fff":"#666", border:"1px solid", borderColor: tier===t?"#0A0A0A":"#E5E7EB", padding:"9px 18px", borderRadius:7, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit", textTransform:"capitalize" }}>{t==="todos"?"Todos":t}</button>
          ))}
        </div>
      </div>
      <div style={{ marginBottom:16, fontSize:13, color:"#9CA3AF" }}>{filtered.length} expertos encontrados</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
        {filtered.map((e,i)=><ExpertCard key={e.id} e={e} delay={i*40} onSelect={onExpertSelect} />)}
      </div>
    </div>
  );
}

// ─── APPLY PAGE ───────────────────────────────────────────────────────────────

function ApplyPage() {
  const [tier, setTier] = useState(null);
  return (
    <div style={{ maxWidth:680, margin:"0 auto", padding:"64px 32px" }}>
      <div style={{ marginBottom:40 }}>
        <h1 style={{ fontSize:40, fontWeight:700, letterSpacing:"-1.8px", marginBottom:10 }}>Únete como experto</h1>
        <p style={{ fontSize:15, color:"#666", lineHeight:1.7 }}>Solo aceptamos al 3% de aplicantes Elite y Pro. Spark está abierto para juniors con ganas de crecer.</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:36 }}>
        {TIER_DETAILS.map(t=>(
          <div key={t.key} onClick={()=>setTier(t.key)} style={{ border:"1.5px solid", borderColor: tier===t.key ? TIERS[t.key].color : "#E5E7EB", borderRadius:12, padding:20, cursor:"pointer", background: tier===t.key ? TIERS[t.key].bg : "#fff", transition:"all 0.15s" }}>
            <TierBadge tier={t.key} />
            <div style={{ fontSize:13, color:"#666", marginTop:10, lineHeight:1.5 }}>{t.who}</div>
          </div>
        ))}
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:14, background:"#fff", border:"1px solid #E5E7EB", borderRadius:16, padding:28 }}>
        <h3 style={{ fontSize:18, fontWeight:700, letterSpacing:"-0.5px", marginBottom:4 }}>Información básica</h3>
        {[["Nombre completo","Tu nombre"],["Correo electrónico","tu@email.com"],["LinkedIn o portafolio","https://linkedin.com/in/..."]].map(([l,p])=>(
          <div key={l}>
            <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:5 }}>{l}</label>
            <input placeholder={p} style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
          </div>
        ))}
        <div>
          <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:5 }}>¿Qué implementas con IA?</label>
          <textarea rows={3} placeholder="Describe tu experiencia real implementando IA en empresas..." style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 14px", fontSize:14, fontFamily:"inherit", resize:"none", outline:"none", color:"#0A0A0A", lineHeight:1.6 }} />
        </div>
        <button style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"12px", borderRadius:9, fontSize:14, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Enviar aplicación →</button>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState("home");
  const [showProject, setShowProject] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState(null);

  return (
    <div style={{ fontFamily:"'Inter', system-ui, sans-serif", background:"#FAFAFA", color:"#0A0A0A", minHeight:"100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300..700;1,14..32,400&family=Instrument+Serif:ital@0;1&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#FAFAFA} ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:50, background:"rgba(250,250,250,0.9)", backdropFilter:"blur(16px)", borderBottom:"1px solid #F0F0F0", padding:"0 32px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:28 }}>
          <div onClick={()=>setPage("home")} style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer" }}>
            <div style={{ width:28, height:28, background:"#0A0A0A", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:14, fontWeight:800 }}>N</span>
            </div>
            <span style={{ fontWeight:700, fontSize:15, letterSpacing:"-0.3px" }}>NexusAI</span>
          </div>
          <div style={{ display:"flex", gap:2 }}>
            {[["Expertos","experts"],["Aplicar","apply"],["Precios","home"]].map(([l,p])=>(
              <div key={l} onClick={()=>setPage(p)} style={{ fontSize:13.5, color: page===p?"#0A0A0A":"#888", cursor:"pointer", padding:"5px 12px", borderRadius:6, fontWeight: page===p?600:450, background: page===p?"#F0F0F0":"transparent", transition:"all 0.15s" }}>{l}</div>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button style={{ background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB", padding:"8px 18px", borderRadius:7, fontSize:13.5, fontWeight:550, cursor:"pointer", fontFamily:"inherit" }}>Iniciar sesión</button>
          <button onClick={()=>setShowProject(true)} style={{ background:"#0A0A0A", color:"#fff", border:"none", padding:"8px 18px", borderRadius:7, fontSize:13.5, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Publicar proyecto</button>
        </div>
      </nav>

      {/* PAGE CONTENT */}
      <div style={{ animation:"fadeIn 0.3s ease" }} key={page}>
        {page==="home"    && <HomePage onProject={()=>setShowProject(true)} onExpertSelect={setSelectedExpert} />}
        {page==="experts" && <ExpertsPage onExpertSelect={setSelectedExpert} />}
        {page==="apply"   && <ApplyPage />}
      </div>

      {/* FOOTER */}
      <footer style={{ borderTop:"1px solid #F0F0F0", background:"#fff", padding:"32px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ width:22, height:22, background:"#0A0A0A", borderRadius:5, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ color:"#fff", fontSize:11, fontWeight:800 }}>N</span>
          </div>
          <span style={{ fontWeight:700, fontSize:13.5, letterSpacing:"-0.2px" }}>NexusAI</span>
        </div>
        <div style={{ fontSize:12.5, color:"#C4C4C4" }}>El estándar en implementación de IA · 2025</div>
        <div style={{ display:"flex", gap:20 }}>
          {["Términos","Privacidad","Blog","Contacto"].map(l=>(
            <span key={l} style={{ fontSize:13, color:"#9CA3AF", cursor:"pointer" }}>{l}</span>
          ))}
        </div>
      </footer>

      {/* MODALS */}
      {showProject   && <ProjectModal onClose={()=>setShowProject(false)} />}
      {selectedExpert && <ExpertModal expert={selectedExpert} onClose={()=>setSelectedExpert(null)} />}
    </div>
  );
}
