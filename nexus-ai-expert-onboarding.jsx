import { useState, useEffect } from "react";

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const TIERS = {
  spark: { label:"Spark", color:"#16A34A", bg:"#F0FDF4", border:"#BBF7D0", minHourly:30,  minPkg:50,   maxPkg:499,  diagnosis:"Llamada gratuita 20 min (sin entregable)" },
  pro:   { label:"Pro",   color:"#2563EB", bg:"#EFF6FF", border:"#BFDBFE", minHourly:60,  minPkg:300,  maxPkg:4999, diagnosis:"Mini-diagnóstico $50–$150 con documento" },
  elite: { label:"Elite", color:"#9333EA", bg:"#FAF5FF", border:"#E9D5FF", minHourly:100, minPkg:1000, maxPkg:null, diagnosis:"Sin diagnóstico gratuito — primer paquete desde $1,000" },
};

const MARKETS = [
  { id:"latam",  label:"LATAM",          flag:"🌎", desc:"Colombia, México, Argentina, Perú...", currency:"USD", multiplier:1.0 },
  { id:"spain",  label:"España",         flag:"🇪🇸", desc:"Mercado hispanohablante europeo",      currency:"EUR", multiplier:1.3 },
  { id:"usa",    label:"USA / Canadá",   flag:"🇺🇸", desc:"Mercado anglosajón norteamericano",    currency:"USD", multiplier:2.2 },
  { id:"europe", label:"Europa (otros)", flag:"🇪🇺", desc:"UK, Francia, Alemania, Italia...",     currency:"EUR", multiplier:1.8 },
  { id:"global", label:"Global",         flag:"🌐", desc:"Todos los mercados anteriores",         currency:"USD", multiplier:1.5 },
];

const LANGUAGES = [
  { id:"es", label:"Español",    flag:"🇪🇸", required:true },
  { id:"en", label:"Inglés",     flag:"🇺🇸", required:false },
  { id:"pt", label:"Portugués",  flag:"🇧🇷", required:false },
  { id:"fr", label:"Francés",    flag:"🇫🇷", required:false },
];

const AREAS = [
  { id:"sales",   label:"Ventas con IA",       icon:"📊" },
  { id:"content", label:"Contenido / UGC",     icon:"🎬" },
  { id:"mkt",     label:"Marketing con IA",    icon:"📣" },
  { id:"ops",     label:"Operaciones",         icon:"⚙"  },
  { id:"cx",      label:"Atención al cliente", icon:"💬" },
  { id:"finance", label:"Finanzas con IA",     icon:"💰" },
];

const TOOLS_LIST = ["ChatGPT API","Claude API","Make.com","Zapier","HubSpot","Salesforce","Clay","Apollo","Midjourney","Runway","CapCut AI","Canva AI","Google AI","Meta AI","Notion AI","n8n","Airtable","Supabase"];

const STEPS = [
  { id:1, title:"Tu perfil",     icon:"👤", desc:"Información básica" },
  { id:2, title:"Especialidad",  icon:"🎯", desc:"Qué implementas" },
  { id:3, title:"Mercados",      icon:"🌎", desc:"Dónde quieres trabajar" },
  { id:4, title:"Paquetes",      icon:"📦", desc:"Tus servicios y precios" },
  { id:5, title:"Revisión",      icon:"✦",  desc:"Listo para publicar" },
];

const COUNTRIES = ["Colombia","México","Argentina","Perú","Chile","España","Venezuela","Ecuador","Bolivia","Uruguay","Paraguay","Estados Unidos","Otro"];

// ─── SHARED ───────────────────────────────────────────────────────────────────
function TierBadge({ tier }) {
  const t = TIERS[tier];
  return <span style={{ background:t.bg, color:t.color, border:`1px solid ${t.border}`, padding:"2px 10px", borderRadius:5, fontSize:11, fontWeight:700 }}>{t.label}</span>;
}

function SLabel({ children, style={} }) {
  return <div style={{ fontSize:11, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10, ...style }}>{children}</div>;
}

function Card({ children, style={} }) {
  return <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:14, ...style }}>{children}</div>;
}

function Input({ label, value, onChange, placeholder, type="text", required=false }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      {label && <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>{label}{required && <span style={{ color:"#EF4444", marginLeft:3 }}>*</span>}</label>}
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
        style={{ width:"100%", background:"#FAFAFA", border:`1px solid ${focused?"#0A0A0A":"#E5E7EB"}`, borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A", transition:"border-color 0.15s" }} />
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder, rows=4 }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      {label && <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>{label}</label>}
      <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows}
        onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
        style={{ width:"100%", background:"#FAFAFA", border:`1px solid ${focused?"#0A0A0A":"#E5E7EB"}`, borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", resize:"none", outline:"none", lineHeight:1.6, color:"#0A0A0A", transition:"border-color 0.15s" }} />
    </div>
  );
}

function Btn({ children, onClick, variant="dark", full=false, disabled=false, small=false }) {
  const base = { border:"none", borderRadius:8, fontWeight:650, cursor:disabled?"not-allowed":"pointer", fontFamily:"inherit", transition:"all 0.15s", opacity:disabled?0.45:1, width:full?"100%":"auto", display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6 };
  const size = small?{ padding:"7px 14px", fontSize:12.5 }:{ padding:"11px 22px", fontSize:14 };
  const styles = {
    dark:    { background:"#0A0A0A", color:"#fff" },
    outline: { background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB" },
    ghost:   { background:"#F4F4F5", color:"#374151", border:"1px solid transparent" },
    green:   { background:"#15803D", color:"#fff" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...size, ...styles[variant] }}>{children}</button>;
}

// ─── PRICE HELPER ─────────────────────────────────────────────────────────────
function PriceByMarket({ basePrice, markets, tierKey }) {
  if (!basePrice || markets.length === 0) return null;
  const base = parseInt(basePrice) || 0;
  const active = MARKETS.filter(m => markets.includes(m.id));
  if (active.length <= 1) return null;
  return (
    <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:8, padding:"12px 14px", marginTop:8 }}>
      <div style={{ fontSize:11.5, fontWeight:700, color:"#9CA3AF", marginBottom:8, textTransform:"uppercase", letterSpacing:"0.06em" }}>Precio sugerido por mercado</div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
        {active.map(m => (
          <div key={m.id} style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:7, padding:"7px 12px", fontSize:12.5 }}>
            <span style={{ marginRight:5 }}>{m.flag}</span>
            <span style={{ fontWeight:700, color:"#0A0A0A" }}>${Math.round(base * m.multiplier)}</span>
            <span style={{ color:"#9CA3AF", marginLeft:3 }}>{m.label}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize:12, color:"#9CA3AF", marginTop:8 }}>💡 Los precios se ajustan automáticamente al poder adquisitivo de cada mercado.</div>
    </div>
  );
}

// ─── PACKAGE BUILDER ─────────────────────────────────────────────────────────
function PackageBuilder({ pkg, index, tierKey, markets, onChange }) {
  const tier = TIERS[tierKey];
  const PKG_NAMES = ["Exploración","Implementación","Transformación"];
  const PKG_DESCS = [
    "Punto de entrada. Bajo compromiso, alto valor percibido.",
    "El paquete principal. Aquí está el 70% de tu revenue.",
    "Premium. Hace que el paquete del medio parezca razonable.",
  ];

  const [items, setItems] = useState(pkg.items || [""]);
  const addItem  = () => setItems(i => { const n=[...i,""]; onChange({...pkg,items:n}); return n; });
  const editItem = (idx,val) => setItems(i => { const n=[...i]; n[idx]=val; onChange({...pkg,items:n}); return n; });
  const removeItem = (idx) => setItems(i => { const n=i.filter((_,j)=>j!==idx); onChange({...pkg,items:n}); return n; });

  const priceError = pkg.price && parseInt(pkg.price) < tier.minPkg;

  return (
    <Card style={{ padding:24, borderColor: index===1?"#0A0A0A":"#E5E7EB", boxShadow: index===1?"0 4px 16px rgba(0,0,0,0.07)":"none", position:"relative" }}>
      {index===1 && (
        <div style={{ position:"absolute", top:-1, left:24, background:"#0A0A0A", color:"#fff", fontSize:10.5, fontWeight:700, padding:"3px 12px", borderRadius:"0 0 7px 7px", letterSpacing:"0.05em" }}>PAQUETE PRINCIPAL</div>
      )}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18, marginTop: index===1?8:0 }}>
        <div>
          <div style={{ fontSize:16, fontWeight:700, letterSpacing:"-0.3px" }}>{PKG_NAMES[index]}</div>
          <div style={{ fontSize:12.5, color:"#9CA3AF", marginTop:2 }}>{PKG_DESCS[index]}</div>
        </div>
        <TierBadge tier={tierKey} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:16 }}>
        <div>
          <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>
            Precio base (USD) <span style={{ color:"#EF4444" }}>*</span>
          </label>
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:14, color:"#9CA3AF", fontWeight:600 }}>$</span>
            <input value={pkg.price||""} onChange={e=>onChange({...pkg,price:e.target.value})}
              placeholder={`Mín. $${tier.minPkg}`} type="number"
              style={{ width:"100%", background: priceError?"#FEF2F2":"#FAFAFA", border:`1px solid ${priceError?"#EF4444":"#E5E7EB"}`, borderRadius:8, padding:"11px 14px 11px 28px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
          </div>
          {priceError && <div style={{ fontSize:12, color:"#EF4444", marginTop:4 }}>Mínimo ${tier.minPkg} para tier {tier.label}</div>}
        </div>
        <div>
          <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Duración estimada</label>
          <select value={pkg.duration||""} onChange={e=>onChange({...pkg,duration:e.target.value})}
            style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color: pkg.duration?"#0A0A0A":"#9CA3AF" }}>
            <option value="">Seleccionar</option>
            {["1–2 días","3–5 días","1 semana","2 semanas","3–4 semanas","1–2 meses","2–3 meses","3+ meses"].map(d=><option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* Price by market */}
      <PriceByMarket basePrice={pkg.price} markets={markets} tierKey={tierKey} />

      {/* Deliverables */}
      <div style={{ marginTop:16, marginBottom:14 }}>
        <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:10 }}>¿Qué incluye? <span style={{ color:"#EF4444" }}>*</span></label>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {items.map((item,i)=>(
            <div key={i} style={{ display:"flex", gap:8 }}>
              <span style={{ color:"#15803D", fontWeight:700, fontSize:14, marginTop:12, flexShrink:0 }}>✓</span>
              <input value={item} onChange={e=>editItem(i,e.target.value)}
                placeholder={["Auditoría completa del proceso actual","Implementación y configuración del sistema","Documentación y capacitación del equipo"][i]||"Entregable del paquete..."}
                style={{ flex:1, background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:7, padding:"9px 12px", fontSize:13.5, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
              {items.length > 1 && (
                <button onClick={()=>removeItem(i)} style={{ background:"none", border:"none", color:"#D1D5DB", cursor:"pointer", fontSize:16, padding:"0 4px" }}>✕</button>
              )}
            </div>
          ))}
          <button onClick={addItem} style={{ background:"none", border:"1px dashed #E5E7EB", borderRadius:7, padding:"8px", fontSize:13, color:"#9CA3AF", cursor:"pointer", fontFamily:"inherit", textAlign:"left", transition:"all 0.15s" }}>
            + Agregar entregable
          </button>
        </div>
      </div>

      {/* Diagnosis toggle — only first package */}
      {index===0 && (
        <div style={{ background: TIERS[tierKey].bg, border:`1px solid ${TIERS[tierKey].border}`, borderRadius:9, padding:"12px 14px" }}>
          <div style={{ fontSize:12.5, fontWeight:700, color:TIERS[tierKey].color, marginBottom:4 }}>Diagnóstico para {TIERS[tierKey].label}</div>
          <div style={{ fontSize:13, color:"#374151" }}>{tier.diagnosis}</div>
          {tierKey==="spark" && (
            <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:10 }}>
              <input type="checkbox" id="freecall" defaultChecked style={{ width:15, height:15, cursor:"pointer" }} />
              <label htmlFor="freecall" style={{ fontSize:13, color:"#374151", cursor:"pointer" }}>Activar llamada gratuita de 20 min en mi perfil</label>
            </div>
          )}
          {tierKey==="pro" && (
            <div style={{ marginTop:10 }}>
              <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Precio de tu mini-diagnóstico (USD)</label>
              <div style={{ position:"relative", maxWidth:160 }}>
                <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", fontSize:13, color:"#9CA3AF" }}>$</span>
                <input type="number" defaultValue="99" min="50" max="150"
                  style={{ width:"100%", background:"#fff", border:"1px solid #E5E7EB", borderRadius:7, padding:"8px 12px 8px 24px", fontSize:14, fontFamily:"inherit", outline:"none" }} />
              </div>
              <div style={{ fontSize:12, color:"#9CA3AF", marginTop:4 }}>Rango permitido: $50 – $150</div>
            </div>
          )}
          {tierKey==="elite" && (
            <div style={{ fontSize:12.5, color:TIERS.elite.color, marginTop:6, fontWeight:600 }}>⚠ Los expertos Elite no ofrecen diagnósticos gratuitos. Esto protege tu posicionamiento premium.</div>
          )}
        </div>
      )}
    </Card>
  );
}

// ─── MARKET SELECTOR ─────────────────────────────────────────────────────────
function MarketSelector({ selected, onChange }) {
  const toggle = (id) => {
    if (id==="global") { onChange(["global"]); return; }
    const next = selected.includes("global") ? [id] : selected.includes(id) ? selected.filter(s=>s!==id) : [...selected.filter(s=>s!=="global"), id];
    onChange(next.length ? next : []);
  };
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
      {MARKETS.map(m=>{
        const active = selected.includes(m.id);
        const mul = m.multiplier;
        return (
          <div key={m.id} onClick={()=>toggle(m.id)}
            style={{ border:`1.5px solid`, borderColor: active?"#0A0A0A":"#E5E7EB", borderRadius:12, padding:"14px 18px", cursor:"pointer", background: active?"#0A0A0A":"#fff", transition:"all 0.15s", display:"flex", alignItems:"center", gap:14 }}>
            <span style={{ fontSize:24, flexShrink:0 }}>{m.flag}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:14, fontWeight:700, color: active?"#fff":"#0A0A0A" }}>{m.label}</div>
              <div style={{ fontSize:13, color: active?"rgba(255,255,255,0.6)":"#9CA3AF", marginTop:1 }}>{m.desc}</div>
            </div>
            <div style={{ textAlign:"right", flexShrink:0 }}>
              <div style={{ fontSize:13, fontWeight:700, color: active?"#fff":"#374151" }}>
                {mul===1?"Base":`×${mul} precio`}
              </div>
              <div style={{ fontSize:11.5, color: active?"rgba(255,255,255,0.5)":"#9CA3AF", marginTop:1 }}>
                {m.currency} · {mul===1?"mercado local":mul>=2?"mayor poder adquisitivo":"poder adquisitivo medio"}
              </div>
            </div>
            <div style={{ width:20, height:20, borderRadius:"50%", border:`2px solid`, borderColor: active?"#fff":"#D1D5DB", background: active?"#fff":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.15s" }}>
              {active && <span style={{ color:"#0A0A0A", fontSize:11, fontWeight:900 }}>✓</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── LANGUAGE SELECTOR ───────────────────────────────────────────────────────
function LanguageSelector({ selected, onChange }) {
  const toggle = (id) => {
    if (id==="es") return;
    onChange(selected.includes(id) ? selected.filter(s=>s!==id) : [...selected,id]);
  };
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
      {LANGUAGES.map(l=>{
        const active = selected.includes(l.id);
        return (
          <div key={l.id} onClick={()=>toggle(l.id)}
            style={{ border:`1.5px solid`, borderColor: active?"#0A0A0A":"#E5E7EB", borderRadius:10, padding:"14px 10px", cursor: l.required?"default":"pointer", textAlign:"center", background: active?"#0A0A0A":"#fff", transition:"all 0.15s", opacity: l.required?0.85:1 }}>
            <div style={{ fontSize:22, marginBottom:5 }}>{l.flag}</div>
            <div style={{ fontSize:13.5, fontWeight:700, color: active?"#fff":"#0A0A0A" }}>{l.label}</div>
            {l.required && <div style={{ fontSize:11, color: active?"rgba(255,255,255,0.6)":"#9CA3AF", marginTop:2 }}>Requerido</div>}
          </div>
        );
      })}
    </div>
  );
}

// ─── MAIN ONBOARDING ─────────────────────────────────────────────────────────
export default function ExpertOnboarding() {
  const [step, setStep]   = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const [profile, setProfile] = useState({
    name:"", email:"", country:"", city:"", linkedin:"", bio:"", headline:"", tier:"pro",
  });
  const [specialty, setSpecialty] = useState({
    areas:[], tools:[], experience:"", cases:"",
  });
  const [markets, setMarkets]     = useState({ regions:["latam"], languages:["es"], englishLevel:"" });
  const [packages, setPackages]   = useState([
    { price:"", duration:"", items:["","",""] },
    { price:"", duration:"", items:["","","",""] },
    { price:"", duration:"", items:["","","","",""] },
  ]);

  const tierObj = TIERS[profile.tier];

  const canNext = () => {
    if (step===1) return profile.name && profile.email && profile.country && profile.tier && profile.headline;
    if (step===2) return specialty.areas.length > 0 && specialty.tools.length > 0 && specialty.experience;
    if (step===3) return markets.regions.length > 0 && markets.languages.length > 0;
    if (step===4) return packages[0].price && packages[1].price && packages[0].items.filter(Boolean).length >= 2 && packages[1].items.filter(Boolean).length >= 2;
    return false;
  };

  const next = () => step < 5 ? setStep(s=>s+1) : setSubmitted(true);
  const back = () => setStep(s=>s-1);

  // ── SUBMITTED ──────────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div style={{ minHeight:"calc(100vh - 58px)", display:"flex", alignItems:"center", justifyContent:"center", padding:32 }}>
        <div style={{ maxWidth:520, textAlign:"center", animation:"slideUp 0.4s ease" }}>
          <div style={{ width:72, height:72, background:"#F0FDF4", border:"2px solid #BBF7D0", borderRadius:20, display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, margin:"0 auto 24px" }}>✓</div>
          <h2 style={{ fontSize:28, fontWeight:700, letterSpacing:"-1px", marginBottom:12 }}>Aplicación enviada</h2>
          <p style={{ fontSize:15, color:"#555", lineHeight:1.75, marginBottom:28 }}>
            Revisamos tu perfil manualmente en las próximas <strong>48 horas</strong>. Si es aprobado, tu perfil se publica y empiezas a recibir proyectos.
          </p>

          <Card style={{ padding:24, marginBottom:20, textAlign:"left" }}>
            <SLabel style={{ marginBottom:14 }}>Tu resumen</SLabel>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {[
                ["Nombre", profile.name],
                ["Tier solicitado", tierObj.label],
                ["Mercados", markets.regions.map(r=>MARKETS.find(m=>m.id===r)?.label).join(", ")],
                ["Idiomas", markets.languages.map(l=>LANGUAGES.find(x=>x.id===l)?.label).join(", ")],
                ["Áreas", specialty.areas.map(a=>AREAS.find(x=>x.id===a)?.label).join(", ")],
                ["Paquete principal", packages[1].price ? `$${packages[1].price}` : "—"],
              ].map(([k,v])=>(
                <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #F9FAFB" }}>
                  <span style={{ fontSize:13, color:"#9CA3AF" }}>{k}</span>
                  <span style={{ fontSize:13, fontWeight:650, color:"#0A0A0A" }}>{v||"—"}</span>
                </div>
              ))}
            </div>
          </Card>

          {markets.regions.includes("usa") || markets.regions.includes("europe") || markets.regions.includes("global") ? (
            <div style={{ background:"#EFF6FF", border:"1px solid #BFDBFE", borderRadius:10, padding:"14px 16px", marginBottom:20, textAlign:"left" }}>
              <div style={{ fontSize:13.5, fontWeight:700, color:"#1D4ED8", marginBottom:4 }}>🌎 Mercado internacional activado</div>
              <div style={{ fontSize:13, color:"#374151", lineHeight:1.6 }}>Solicitaste trabajar en mercados de mayor poder adquisitivo. Necesitaremos verificar tu nivel de inglés antes de activar esos mercados en tu perfil.</div>
            </div>
          ) : null}

          <Btn onClick={()=>{ setStep(1); setSubmitted(false); }} variant="outline" full>Editar aplicación</Btn>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight:"calc(100vh - 58px)", background:"#FAFAFA" }}>
      <div style={{ maxWidth:720, margin:"0 auto", padding:"40px 24px 80px" }}>

        {/* PROGRESS */}
        <div style={{ marginBottom:36 }}>
          <div style={{ display:"flex", justifyContent:"center", gap:6, marginBottom:18 }}>
            {STEPS.map((s,i)=>(
              <div key={s.id} style={{ display:"flex", alignItems:"center", gap:6 }}>
                <div onClick={()=>s.id<step&&setStep(s.id)}
                  style={{ width:34, height:34, borderRadius:9, background: step>s.id?"#0A0A0A":step===s.id?"#0A0A0A":"#F0F0F0", color: step>=s.id?"#fff":"#9CA3AF", display:"flex", alignItems:"center", justifyContent:"center", fontSize: step>s.id?14:13, fontWeight:700, cursor: s.id<step?"pointer":"default", transition:"all 0.25s" }}>
                  {step>s.id?"✓":s.icon}
                </div>
                {i<STEPS.length-1 && <div style={{ width:32, height:2, background: step>s.id?"#0A0A0A":"#E5E7EB", borderRadius:1, transition:"background 0.3s" }} />}
              </div>
            ))}
          </div>
          <div style={{ height:3, background:"#F0F0F0", borderRadius:2, marginBottom:8 }}>
            <div style={{ width:`${((step-1)/4)*100}%`, height:"100%", background:"#0A0A0A", borderRadius:2, transition:"width 0.4s ease" }} />
          </div>
          <div style={{ textAlign:"center" }}>
            <span style={{ fontSize:13, fontWeight:650, color:"#0A0A0A" }}>{STEPS[step-1].title}</span>
            <span style={{ fontSize:13, color:"#9CA3AF" }}> · {STEPS[step-1].desc} · Paso {step} de {STEPS.length}</span>
          </div>
        </div>

        {/* ── STEP 1 — PROFILE ───────────────────────────────────────────── */}
        {step===1 && (
          <div style={{ animation:"slideUp 0.3s ease" }}>
            <Card style={{ padding:32 }}>
              <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", marginBottom:4 }}>Tu perfil profesional</h2>
              <p style={{ fontSize:14, color:"#9CA3AF", marginBottom:28, lineHeight:1.6 }}>Esta información aparecerá públicamente en tu perfil de NexusAI.</p>

              {/* Tier selector */}
              <div style={{ marginBottom:24 }}>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:10 }}>¿A qué tier aplicas? <span style={{ color:"#EF4444" }}>*</span></label>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
                  {Object.entries(TIERS).map(([key,t])=>(
                    <div key={key} onClick={()=>setProfile({...profile,tier:key})}
                      style={{ border:`1.5px solid`, borderColor: profile.tier===key?t.color:"#E5E7EB", borderRadius:11, padding:"14px", cursor:"pointer", background: profile.tier===key?t.bg:"#fff", transition:"all 0.15s" }}>
                      <TierBadge tier={key} />
                      <div style={{ fontSize:12.5, color:"#555", marginTop:8, lineHeight:1.5 }}>
                        {key==="spark"?"Junior supervisado · Proyectos simples":key==="pro"?"Experto con track record · Calidad consistente":"Top 3% · Proyectos complejos"}
                      </div>
                      <div style={{ fontSize:12, fontWeight:700, color:t.color, marginTop:6 }}>
                        Desde ${t.minHourly}/hr · paquetes desde ${t.minPkg}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                  <Input label="Nombre completo" required value={profile.name} onChange={v=>setProfile({...profile,name:v})} placeholder="Ana García" />
                  <Input label="Correo electrónico" required type="email" value={profile.email} onChange={v=>setProfile({...profile,email:v})} placeholder="ana@gmail.com" />
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                  <div>
                    <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>País <span style={{ color:"#EF4444" }}>*</span></label>
                    <select value={profile.country} onChange={e=>setProfile({...profile,country:e.target.value})}
                      style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color: profile.country?"#0A0A0A":"#9CA3AF" }}>
                      <option value="">Seleccionar</option>
                      {COUNTRIES.map(c=><option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <Input label="Ciudad" value={profile.city} onChange={v=>setProfile({...profile,city:v})} placeholder="Bogotá" />
                </div>
                <Input label="LinkedIn o portafolio" value={profile.linkedin} onChange={v=>setProfile({...profile,linkedin:v})} placeholder="linkedin.com/in/tuusuario" />
                <div>
                  <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>
                    Titular de tu perfil <span style={{ color:"#EF4444" }}>*</span>
                    <span style={{ fontSize:11, fontWeight:400, color:"#9CA3AF", marginLeft:6 }}>Aparece debajo de tu nombre</span>
                  </label>
                  <input value={profile.headline} onChange={e=>setProfile({...profile,headline:e.target.value})}
                    placeholder="Ej: Transformo equipos de ventas con IA. En promedio mis clientes cierran 40% más deals en 90 días."
                    style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
                  <div style={{ fontSize:12, color:"#9CA3AF", marginTop:4 }}>Sé específico con resultados. "Ayudo a empresas con IA" es débil. "Reduzco el tiempo de onboarding un 60% con IA" es poderoso.</div>
                </div>
                <Textarea label="Bio profesional" value={profile.bio} onChange={v=>setProfile({...profile,bio:v})} placeholder="Describe tu experiencia real implementando IA en empresas. Sé concreto: industrias, herramientas, resultados. Evita el lenguaje genérico." rows={4} />
              </div>
            </Card>
            <div style={{ display:"flex", justifyContent:"flex-end", marginTop:16 }}>
              <Btn onClick={next} disabled={!canNext()} variant="dark">Continuar →</Btn>
            </div>
          </div>
        )}

        {/* ── STEP 2 — SPECIALTY ─────────────────────────────────────────── */}
        {step===2 && (
          <div style={{ animation:"slideUp 0.3s ease", display:"flex", flexDirection:"column", gap:16 }}>
            <Card style={{ padding:28 }}>
              <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", marginBottom:4 }}>Tu especialidad</h2>
              <p style={{ fontSize:14, color:"#9CA3AF", marginBottom:24 }}>Define exactamente qué implementas. Esto determina qué proyectos recibes.</p>

              <div style={{ marginBottom:22 }}>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:10 }}>Áreas de implementación <span style={{ color:"#EF4444" }}>*</span></label>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                  {AREAS.map(a=>{
                    const active = specialty.areas.includes(a.id);
                    return (
                      <div key={a.id} onClick={()=>setSpecialty({...specialty, areas: active?specialty.areas.filter(x=>x!==a.id):[...specialty.areas,a.id]})}
                        style={{ border:`1.5px solid`, borderColor: active?"#0A0A0A":"#E5E7EB", borderRadius:10, padding:"12px", cursor:"pointer", background: active?"#0A0A0A":"#fff", textAlign:"center", transition:"all 0.15s" }}>
                        <div style={{ fontSize:22, marginBottom:5 }}>{a.icon}</div>
                        <div style={{ fontSize:13, fontWeight:650, color: active?"#fff":"#374151" }}>{a.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginBottom:22 }}>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:10 }}>Herramientas que dominas <span style={{ color:"#EF4444" }}>*</span></label>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                  {TOOLS_LIST.map(t=>{
                    const active = specialty.tools.includes(t);
                    return (
                      <div key={t} onClick={()=>setSpecialty({...specialty, tools: active?specialty.tools.filter(x=>x!==t):[...specialty.tools,t]})}
                        style={{ border:`1px solid`, borderColor: active?"#0A0A0A":"#E5E7EB", borderRadius:7, padding:"6px 14px", cursor:"pointer", background: active?"#0A0A0A":"#fff", fontSize:13, fontWeight: active?650:500, color: active?"#fff":"#374151", transition:"all 0.15s" }}>
                        {t}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                <div>
                  <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>
                    Años de experiencia implementando IA <span style={{ color:"#EF4444" }}>*</span>
                  </label>
                  <div style={{ display:"flex", gap:8 }}>
                    {["Menos de 1 año","1–2 años","2–4 años","4+ años"].map(e=>(
                      <div key={e} onClick={()=>setSpecialty({...specialty,experience:e})}
                        style={{ flex:1, border:`1.5px solid`, borderColor: specialty.experience===e?"#0A0A0A":"#E5E7EB", borderRadius:8, padding:"10px 8px", cursor:"pointer", textAlign:"center", background: specialty.experience===e?"#0A0A0A":"#fff", fontSize:13, fontWeight: specialty.experience===e?650:500, color: specialty.experience===e?"#fff":"#374151", transition:"all 0.15s" }}>
                        {e}
                      </div>
                    ))}
                  </div>
                </div>
                <Textarea label="Describe un resultado real que hayas generado" value={specialty.cases} onChange={v=>setSpecialty({...specialty,cases:v})} placeholder="Ej: Implementé un sistema de lead scoring con HubSpot + GPT para una SaaS B2B. Resultado: la tasa de cierre pasó de 12% a 31% en 8 semanas." rows={3} />
              </div>
            </Card>
            <div style={{ display:"flex", justifyContent:"space-between" }}>
              <Btn onClick={back} variant="ghost">← Volver</Btn>
              <Btn onClick={next} disabled={!canNext()} variant="dark">Continuar →</Btn>
            </div>
          </div>
        )}

        {/* ── STEP 3 — MARKETS ───────────────────────────────────────────── */}
        {step===3 && (
          <div style={{ animation:"slideUp 0.3s ease", display:"flex", flexDirection:"column", gap:16 }}>
            <Card style={{ padding:28 }}>
              <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", marginBottom:4 }}>¿Dónde quieres trabajar?</h2>
              <p style={{ fontSize:14, color:"#9CA3AF", marginBottom:6, lineHeight:1.6 }}>
                Si hablas inglés y tienes experiencia relevante, puedes activar USA y Europa — donde el poder adquisitivo es hasta 2x mayor.
              </p>

              {/* Explainer */}
              <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:10, padding:"12px 16px", marginBottom:24, display:"flex", gap:12 }}>
                <span style={{ fontSize:18 }}>💡</span>
                <div style={{ fontSize:13.5, color:"#374151", lineHeight:1.6 }}>
                  Un experto de Bogotá que cobra <strong>$60/hr</strong> en LATAM puede cobrar <strong>$132/hr</strong> en USA — y sigue siendo competitivo allá. NexusAI ajusta los precios de tu perfil automáticamente según el mercado.
                </div>
              </div>

              <MarketSelector selected={markets.regions} onChange={v=>setMarkets({...markets,regions:v})} />
            </Card>

            <Card style={{ padding:28 }}>
              <h3 style={{ fontSize:17, fontWeight:700, letterSpacing:"-0.4px", marginBottom:4 }}>Idiomas de trabajo</h3>
              <p style={{ fontSize:14, color:"#9CA3AF", marginBottom:18 }}>El español es requerido. Para activar mercados de USA/Europa necesitas inglés.</p>
              <LanguageSelector selected={markets.languages} onChange={v=>setMarkets({...markets,languages:v})} />

              {/* English level — only if english selected */}
              {markets.languages.includes("en") && (
                <div style={{ marginTop:18 }}>
                  <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:8 }}>Nivel de inglés</label>
                  <div style={{ display:"flex", gap:8 }}>
                    {["Básico","Intermedio","Avanzado","Nativo"].map(l=>(
                      <div key={l} onClick={()=>setMarkets({...markets,englishLevel:l})}
                        style={{ flex:1, border:`1.5px solid`, borderColor: markets.englishLevel===l?"#0A0A0A":"#E5E7EB", borderRadius:8, padding:"9px 6px", cursor:"pointer", textAlign:"center", background: markets.englishLevel===l?"#0A0A0A":"#fff", fontSize:13, fontWeight: markets.englishLevel===l?650:500, color: markets.englishLevel===l?"#fff":"#374151", transition:"all 0.15s" }}>
                        {l}
                      </div>
                    ))}
                  </div>
                  {(markets.regions.includes("usa") || markets.regions.includes("europe") || markets.regions.includes("global")) && markets.englishLevel && ["Básico","Intermedio"].includes(markets.englishLevel) && (
                    <div style={{ marginTop:10, background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:8, padding:"10px 12px", fontSize:13, color:"#92400E" }}>
                      ⚠ Para mercados USA/Europa recomendamos nivel Avanzado o Nativo. El mercado anglosajón requiere comunicación fluida.
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Market preview */}
            {markets.regions.length > 0 && (
              <Card style={{ padding:20, background:"#F9FAFB" }}>
                <SLabel style={{ marginBottom:10 }}>Tu alcance potencial</SLabel>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
                  {[
                    ["🌎", markets.regions.filter(r=>["latam"].includes(r)).length>0?"LATAM activo":"LATAM inactivo", markets.regions.includes("latam")],
                    ["🇺🇸", markets.regions.filter(r=>["usa","global"].includes(r)).length>0?"USA activo":"USA inactivo", markets.regions.includes("usa")||markets.regions.includes("global")],
                    ["🇪🇺", markets.regions.filter(r=>["europe","spain","global"].includes(r)).length>0?"Europa activo":"Europa inactivo", markets.regions.includes("europe")||markets.regions.includes("spain")||markets.regions.includes("global")],
                  ].map(([flag,label,active])=>(
                    <div key={label} style={{ background: active?"#F0FDF4":"#fff", border:`1px solid ${active?"#BBF7D0":"#F0F0F0"}`, borderRadius:9, padding:"12px", textAlign:"center" }}>
                      <div style={{ fontSize:20, marginBottom:4 }}>{flag}</div>
                      <div style={{ fontSize:12.5, fontWeight:650, color: active?"#15803D":"#9CA3AF" }}>{label}</div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <div style={{ display:"flex", justifyContent:"space-between" }}>
              <Btn onClick={back} variant="ghost">← Volver</Btn>
              <Btn onClick={next} disabled={!canNext()} variant="dark">Continuar →</Btn>
            </div>
          </div>
        )}

        {/* ── STEP 4 — PACKAGES ──────────────────────────────────────────── */}
        {step===4 && (
          <div style={{ animation:"slideUp 0.3s ease", display:"flex", flexDirection:"column", gap:16 }}>
            <div>
              <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", marginBottom:4 }}>Tus paquetes de servicio</h2>
              <p style={{ fontSize:14, color:"#9CA3AF", lineHeight:1.6, marginBottom:4 }}>
                Define exactamente qué ofreces. NexusAI exige mínimo 2 paquetes. El tercero es opcional pero recomendado — crea el efecto ancla.
              </p>
              <div style={{ display:"inline-flex", gap:6, alignItems:"center", background: tierObj.bg, border:`1px solid ${tierObj.border}`, borderRadius:8, padding:"6px 12px", fontSize:13, color: tierObj.color, fontWeight:600 }}>
                <TierBadge tier={profile.tier} />
                Mínimo ${tierObj.minPkg} por paquete · Desde ${tierObj.minHourly}/hr
              </div>
            </div>

            {packages.map((pkg,i)=>(
              <PackageBuilder key={i} pkg={pkg} index={i} tierKey={profile.tier} markets={markets.regions}
                onChange={updated=>setPackages(prev=>prev.map((p,j)=>j===i?updated:p))} />
            ))}

            <div style={{ display:"flex", justifyContent:"space-between" }}>
              <Btn onClick={back} variant="ghost">← Volver</Btn>
              <Btn onClick={next} disabled={!canNext()} variant="dark">Revisar perfil →</Btn>
            </div>
          </div>
        )}

        {/* ── STEP 5 — REVIEW ────────────────────────────────────────────── */}
        {step===5 && (
          <div style={{ animation:"slideUp 0.3s ease", display:"flex", flexDirection:"column", gap:16 }}>
            <Card style={{ padding:28 }}>
              <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", marginBottom:20 }}>Revisa tu aplicación</h2>

              {/* Profile summary */}
              <div style={{ display:"flex", gap:16, alignItems:"flex-start", marginBottom:24, paddingBottom:20, borderBottom:"1px solid #F0F0F0" }}>
                <div style={{ width:56, height:56, borderRadius:14, background: tierObj.bg, border:`2px solid ${tierObj.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:800, color:tierObj.color, flexShrink:0 }}>
                  {profile.name.split(" ").map(n=>n[0]).join("").slice(0,2)}
                </div>
                <div>
                  <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4 }}>
                    <span style={{ fontSize:18, fontWeight:700 }}>{profile.name}</span>
                    <TierBadge tier={profile.tier} />
                  </div>
                  <div style={{ fontSize:14, color:"#555", marginBottom:4, fontStyle:"italic" }}>"{profile.headline}"</div>
                  <div style={{ fontSize:13, color:"#9CA3AF" }}>📍 {profile.city}{profile.country?`, ${profile.country}`:""}</div>
                </div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
                <div>
                  <SLabel>Especialidades</SLabel>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                    {specialty.areas.map(a=><span key={a} style={{ background:"#F4F4F5", color:"#374151", padding:"4px 10px", borderRadius:6, fontSize:12.5, fontWeight:500 }}>{AREAS.find(x=>x.id===a)?.icon} {AREAS.find(x=>x.id===a)?.label}</span>)}
                  </div>
                </div>
                <div>
                  <SLabel>Mercados</SLabel>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                    {markets.regions.map(r=>{
                      const m=MARKETS.find(x=>x.id===r);
                      return <span key={r} style={{ background:"#F4F4F5", color:"#374151", padding:"4px 10px", borderRadius:6, fontSize:12.5, fontWeight:500 }}>{m?.flag} {m?.label}</span>;
                    })}
                  </div>
                </div>
              </div>

              <div>
                <SLabel>Paquetes de servicio</SLabel>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
                  {packages.map((p,i)=>(
                    <div key={i} style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:10, padding:"14px" }}>
                      <div style={{ fontSize:13, fontWeight:700, marginBottom:4 }}>
                        {["Exploración","Implementación","Transformación"][i]}
                      </div>
                      <div style={{ fontSize:20, fontWeight:800, letterSpacing:"-0.8px", marginBottom:2 }}>${p.price||"—"}</div>
                      <div style={{ fontSize:12, color:"#9CA3AF" }}>{p.duration||"Duración no definida"}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:12, padding:"16px 18px", display:"flex", gap:12 }}>
              <span style={{ fontSize:20 }}>✓</span>
              <div style={{ fontSize:13.5, color:"#374151", lineHeight:1.6 }}>
                Tu aplicación será revisada manualmente por el equipo de NexusAI en <strong>48 horas</strong>. Si es aprobada, te notificamos por email y tu perfil queda activo. Si necesitamos cambios, te decimos exactamente qué ajustar.
              </div>
            </div>

            <div style={{ display:"flex", justifyContent:"space-between" }}>
              <Btn onClick={back} variant="ghost">← Editar</Btn>
              <Btn onClick={()=>setSubmitted(true)} variant="green">Enviar aplicación ✓</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
