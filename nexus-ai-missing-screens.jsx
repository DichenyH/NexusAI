import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  ink:     "#0A0A0A",
  paper:   "#FAFAFA",
  border:  "#E5E7EB",
  muted:   "#9CA3AF",
  subtle:  "#F4F4F5",
  green:   "#15803D",
  greenBg: "#F0FDF4",
  greenBd: "#BBF7D0",
  red:     "#B91C1C",
  redBg:   "#FEF2F2",
  redBd:   "#FECACA",
  amber:   "#D97706",
  amberBg: "#FFFBEB",
  amberBd: "#FDE68A",
  blue:    "#2563EB",
  blueBg:  "#EFF6FF",
  blueBd:  "#BFDBFE",
  purple:  "#9333EA",
  purpleBg:"#FAF5FF",
  purpleBd:"#E9D5FF",
};

const TIERS = {
  spark: { label:"Spark", color:C.green,  bg:C.greenBg,  border:C.greenBd  },
  pro:   { label:"Pro",   color:C.blue,   bg:C.blueBg,   border:C.blueBd   },
  elite: { label:"Elite", color:C.purple, bg:C.purpleBg, border:C.purpleBd },
};

// ─── MOCK EXPERTS ─────────────────────────────────────────────────────────────
const EXPERTS = [
  { id:1, name:"Valentina Ríos",    role:"AI Sales Systems",          tier:"elite", area:"sales",   country:"Colombia", rating:4.98, projects:34, rate:120, available:true,  responseTime:"<2h",  markets:["latam","usa"],    tags:["CRM AI","Lead Scoring","Pipeline"],        avatar:"VR", bio:"Mis clientes cierran 40% más deals en 90 días." },
  { id:2, name:"Camilo Restrepo",   role:"UGC & AI Video Production", tier:"pro",   area:"ugc",     country:"Colombia", rating:4.92, projects:21, rate:65,  available:true,  responseTime:"<4h",  markets:["latam","spain"],  tags:["TikTok","UGC","Reels","CapCut AI"],        avatar:"CR", bio:"Produzco 30 videos/semana con IA para marcas." },
  { id:3, name:"Felipe Torres",     role:"Marketing Automation",      tier:"pro",   area:"mkt",     country:"México",   rating:4.87, projects:18, rate:80,  available:false, responseTime:"<6h",  markets:["latam"],          tags:["Meta Ads","Email AI","Segmentación"],      avatar:"FT", bio:"Reduzco el costo por lead un 50% con IA." },
  { id:4, name:"Daniela Cruz",      role:"AI Chatbots & CX",          tier:"elite", area:"cx",      country:"Argentina",rating:4.95, projects:29, rate:110, available:true,  responseTime:"<2h",  markets:["latam","europe"], tags:["Chatbot","RAG","Soporte IA","Agentes"],    avatar:"DC", bio:"78% de consultas resueltas sin humano." },
  { id:5, name:"Sara Jiménez",      role:"AI Content Strategy",       tier:"pro",   area:"content", country:"España",   rating:4.89, projects:15, rate:90,  available:true,  responseTime:"<3h",  markets:["spain","europe","latam"], tags:["Estrategia","Copy AI","SEO","Notion AI"], avatar:"SJ", bio:"Multiplico x5 la producción de contenido." },
  { id:6, name:"Andrés Mora",       role:"Sales & Outreach AI",       tier:"pro",   area:"sales",   country:"Colombia", rating:4.83, projects:12, rate:70,  available:true,  responseTime:"<5h",  markets:["latam","usa"],    tags:["Outreach","Clay","Apollo","Sequences"],    avatar:"AM", bio:"Reply rates de 18% con outreach hiperpersonalizado." },
  { id:7, name:"Lucía Mendoza",     role:"AI Workflows & Ops",        tier:"spark", area:"ops",     country:"Perú",     rating:4.75, projects:8,  rate:45,  available:true,  responseTime:"<8h",  markets:["latam"],          tags:["Make.com","Zapier","n8n","Automatización"], avatar:"LM", bio:"Automatizo procesos manuales que consumen horas." },
  { id:8, name:"Mateo Gutiérrez",   role:"AI Financial Analysis",     tier:"elite", area:"finance", country:"Chile",    rating:4.97, projects:22, rate:130, available:false, responseTime:"<2h",  markets:["latam","usa"],    tags:["Finanzas IA","Análisis","Dashboards"],     avatar:"MG", bio:"Dashboards de BI con IA en tiempo real." },
];

const AREAS = [
  { id:"all",     label:"Todos",         icon:"✦" },
  { id:"sales",   label:"Ventas",        icon:"📊" },
  { id:"ugc",     label:"Video / UGC",   icon:"🎬" },
  { id:"mkt",     label:"Marketing",     icon:"📣" },
  { id:"cx",      label:"Chatbots / CX", icon:"💬" },
  { id:"content", label:"Contenido",     icon:"✍" },
  { id:"ops",     label:"Operaciones",   icon:"⚙"  },
  { id:"finance", label:"Finanzas",      icon:"💰" },
];

// ─── SHARED ───────────────────────────────────────────────────────────────────
function TierBadge({ tier }) {
  const t = TIERS[tier];
  return (
    <span style={{ background:t.bg, color:t.color, border:`1px solid ${t.border}`,
      padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700, letterSpacing:"0.02em" }}>
      {t.label}
    </span>
  );
}

function Card({ children, style={}, onClick }) {
  return (
    <div onClick={onClick} style={{ background:"#fff", border:`1px solid ${C.border}`,
      borderRadius:16, ...style }}>
      {children}
    </div>
  );
}

function Btn({ children, onClick, variant="dark", full=false, disabled=false, small=false }) {
  const base = { border:"none", borderRadius:9, fontWeight:650, cursor:disabled?"not-allowed":"pointer",
    fontFamily:"inherit", transition:"all 0.15s", opacity:disabled?0.4:1,
    width:full?"100%":"auto", display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6 };
  const size = small ? { padding:"7px 13px", fontSize:12.5 } : { padding:"11px 22px", fontSize:14 };
  const styles = {
    dark:    { background:C.ink, color:"#fff" },
    outline: { background:"transparent", color:C.ink, border:`1px solid ${C.border}` },
    ghost:   { background:C.subtle, color:"#374151" },
    green:   { background:C.green, color:"#fff" },
    red:     { background:C.red,   color:"#fff" },
    tier:    { background:C.purpleBg, color:C.purple, border:`1px solid ${C.purpleBd}` },
  };
  return (
    <button onClick={onClick} disabled={disabled}
      style={{...base,...size,...styles[variant]}}>
      {children}
    </button>
  );
}

function Avatar({ initials, size=38, tier }) {
  const t = tier ? TIERS[tier] : null;
  return (
    <div style={{ width:size, height:size, borderRadius:size*0.28,
      background: t ? t.bg : C.subtle,
      border: t ? `2px solid ${t.border}` : `1px solid ${C.border}`,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:size*0.3, fontWeight:800, color: t ? t.color : "#374151",
      flexShrink:0, letterSpacing:"-0.5px" }}>
      {initials}
    </div>
  );
}

function Stars({ rating, size=13 }) {
  const full = Math.floor(rating);
  return (
    <span style={{ fontSize:size, color:"#F59E0B", letterSpacing:"1px" }}>
      {"★".repeat(full)}{"☆".repeat(5-full)}
    </span>
  );
}

function Pill({ children, active, onClick, color }) {
  return (
    <button onClick={onClick}
      style={{ background: active ? C.ink : "#fff",
        color: active ? "#fff" : "#555",
        border: `1px solid ${active ? C.ink : C.border}`,
        padding:"7px 16px", borderRadius:20, fontSize:13, fontWeight: active?650:500,
        cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s",
        display:"inline-flex", alignItems:"center", gap:6, whiteSpace:"nowrap" }}>
      {children}
    </button>
  );
}

// ─── 1. EXPERT DIRECTORY ─────────────────────────────────────────────────────
function ExpertDirectory({ onHire }) {
  const [area,      setArea]      = useState("all");
  const [tier,      setTier]      = useState("all");
  const [market,    setMarket]    = useState("all");
  const [onlyAvail, setOnlyAvail] = useState(false);
  const [query,     setQuery]     = useState("");
  const [hovered,   setHovered]   = useState(null);
  const [focused,   setFocused]   = useState(false);

  const filtered = EXPERTS.filter(e => {
    if (area   !== "all" && e.area !== area) return false;
    if (tier   !== "all" && e.tier !== tier) return false;
    if (market !== "all" && !e.markets.includes(market)) return false;
    if (onlyAvail && !e.available) return false;
    if (query && !e.name.toLowerCase().includes(query.toLowerCase()) &&
        !e.role.toLowerCase().includes(query.toLowerCase()) &&
        !e.tags.join(" ").toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ maxWidth:1080, margin:"0 auto", padding:"40px 28px 80px" }}>

      {/* Header */}
      <div style={{ marginBottom:32 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:20 }}>
          <div>
            <h1 style={{ fontSize:34, fontWeight:700, letterSpacing:"-1.2px", lineHeight:1.1, marginBottom:8 }}>
              Expertos en IA
            </h1>
            <p style={{ fontSize:15, color:C.muted }}>
              {filtered.length} expertos disponibles · Top 3% verificados por NexusAI
            </p>
          </div>
          {/* Search */}
          <div style={{ position:"relative", width:280 }}>
            <span style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)",
              fontSize:14, color:C.muted }}>🔍</span>
            <input value={query} onChange={e=>setQuery(e.target.value)}
              onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
              placeholder="Buscar por nombre, rol o herramienta..."
              style={{ width:"100%", background:"#fff",
                border:`1px solid ${focused ? C.ink : C.border}`,
                borderRadius:10, padding:"10px 14px 10px 38px",
                fontSize:13.5, fontFamily:"inherit", outline:"none", color:C.ink,
                transition:"border-color 0.15s" }} />
          </div>
        </div>

        {/* Area filters */}
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
          {AREAS.map(a => (
            <Pill key={a.id} active={area===a.id} onClick={()=>setArea(a.id)}>
              {a.icon} {a.label}
            </Pill>
          ))}
        </div>

        {/* Secondary filters */}
        <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
          <div style={{ display:"flex", gap:6 }}>
            {["all","spark","pro","elite"].map(t => (
              <button key={t} onClick={()=>setTier(t)}
                style={{ background: tier===t ? C.ink : "#fff",
                  color: tier===t ? "#fff" : C.muted,
                  border:`1px solid ${tier===t ? C.ink : C.border}`,
                  padding:"5px 13px", borderRadius:7, fontSize:12.5, fontWeight:600,
                  cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s",
                  textTransform:"capitalize" }}>
                {t==="all" ? "Todos los tiers" : t}
              </button>
            ))}
          </div>
          <div style={{ width:1, height:20, background:C.border }} />
          <div style={{ display:"flex", gap:6 }}>
            {[["all","🌐 Todos"],["latam","🌎 LATAM"],["usa","🇺🇸 USA"],["spain","🇪🇸 España"],["europe","🇪🇺 Europa"]].map(([v,l]) => (
              <button key={v} onClick={()=>setMarket(v)}
                style={{ background: market===v ? C.ink : "#fff",
                  color: market===v ? "#fff" : C.muted,
                  border:`1px solid ${market===v ? C.ink : C.border}`,
                  padding:"5px 13px", borderRadius:7, fontSize:12.5, fontWeight:600,
                  cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>
                {l}
              </button>
            ))}
          </div>
          <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:8 }}>
            <div onClick={()=>setOnlyAvail(v=>!v)}
              style={{ width:36, height:20, borderRadius:10,
                background: onlyAvail ? C.ink : C.border,
                cursor:"pointer", position:"relative", transition:"background 0.2s" }}>
              <div style={{ position:"absolute", top:3, left: onlyAvail?18:3,
                width:14, height:14, borderRadius:"50%", background:"#fff",
                transition:"left 0.2s", boxShadow:"0 1px 3px rgba(0,0,0,0.2)" }} />
            </div>
            <span style={{ fontSize:13, color: onlyAvail ? C.ink : C.muted, fontWeight:500 }}>
              Solo disponibles
            </span>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
          {filtered.map(e => (
            <Card key={e.id}
              style={{ padding:24, cursor:"pointer", transition:"all 0.2s",
                transform: hovered===e.id ? "translateY(-3px)" : "none",
                boxShadow: hovered===e.id ? "0 12px 40px rgba(0,0,0,0.09)" : "0 1px 4px rgba(0,0,0,0.04)",
                borderColor: hovered===e.id ? "#C4C4C4" : C.border }}
              onClick={()=>onHire && onHire(e)}
              onMouseEnter={()=>setHovered(e.id)}
              onMouseLeave={()=>setHovered(null)}>

              {/* Top row */}
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:14 }}>
                <Avatar initials={e.avatar} size={46} tier={e.tier} />
                <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
                  <TierBadge tier={e.tier} />
                  <span style={{ fontSize:11.5, color: e.available ? C.green : C.muted,
                    fontWeight:600, display:"flex", alignItems:"center", gap:4 }}>
                    <span style={{ width:6, height:6, borderRadius:"50%",
                      background: e.available ? "#22C55E" : C.muted,
                      display:"inline-block" }} />
                    {e.available ? "Disponible" : "Ocupado"}
                  </span>
                </div>
              </div>

              {/* Name + role */}
              <div style={{ marginBottom:10 }}>
                <div style={{ fontSize:16, fontWeight:700, color:C.ink, marginBottom:3,
                  letterSpacing:"-0.3px" }}>
                  {e.name}
                </div>
                <div style={{ fontSize:13.5, color:"#555" }}>{e.role}</div>
                <div style={{ fontSize:12.5, color:C.muted, marginTop:3 }}>
                  📍 {e.country}
                </div>
              </div>

              {/* Bio */}
              <p style={{ fontSize:13, color:"#666", lineHeight:1.6, marginBottom:12,
                fontStyle:"italic", borderLeft:`2px solid ${C.border}`,
                paddingLeft:10 }}>
                "{e.bio}"
              </p>

              {/* Stats */}
              <div style={{ display:"flex", gap:12, marginBottom:12,
                paddingTop:10, borderTop:`1px solid ${C.subtle}` }}>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:14, fontWeight:700 }}>
                    <Stars rating={e.rating} size={11} /> {e.rating}
                  </div>
                  <div style={{ fontSize:11, color:C.muted }}>Rating</div>
                </div>
                <div style={{ width:1, background:C.border }} />
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:14, fontWeight:700 }}>{e.projects}</div>
                  <div style={{ fontSize:11, color:C.muted }}>Proyectos</div>
                </div>
                <div style={{ width:1, background:C.border }} />
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:14, fontWeight:700 }}>${e.rate}/hr</div>
                  <div style={{ fontSize:11, color:C.muted }}>Desde</div>
                </div>
                <div style={{ width:1, background:C.border }} />
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:14, fontWeight:700 }}>{e.responseTime}</div>
                  <div style={{ fontSize:11, color:C.muted }}>Responde</div>
                </div>
              </div>

              {/* Tags */}
              <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:14 }}>
                {e.tags.slice(0,3).map(t => (
                  <span key={t} style={{ background:C.subtle, color:"#52525B",
                    padding:"3px 9px", borderRadius:5, fontSize:11.5, fontWeight:500 }}>
                    {t}
                  </span>
                ))}
                {e.tags.length > 3 && (
                  <span style={{ background:C.subtle, color:C.muted,
                    padding:"3px 9px", borderRadius:5, fontSize:11.5 }}>
                    +{e.tags.length-3}
                  </span>
                )}
              </div>

              {/* Markets */}
              <div style={{ display:"flex", gap:4, marginBottom:16 }}>
                {e.markets.map(m => (
                  <span key={m} style={{ fontSize:11.5, color:C.muted }}>
                    {m==="latam"?"🌎":m==="usa"?"🇺🇸":m==="spain"?"🇪🇸":m==="europe"?"🇪🇺":"🌐"}
                  </span>
                ))}
              </div>

              <Btn variant={e.available?"dark":"ghost"} full small
                disabled={!e.available}>
                {e.available ? "Ver perfil y contratar →" : "No disponible ahora"}
              </Btn>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="🔍"
          title="Sin resultados"
          desc="No encontramos expertos con esos filtros. Prueba ampliar la búsqueda."
          action="Limpiar filtros"
          onAction={()=>{ setArea("all"); setTier("all"); setMarket("all"); setQuery(""); setOnlyAvail(false); }}
        />
      )}
    </div>
  );
}

// ─── 2. ESCROW CONFIRMATION ───────────────────────────────────────────────────
function EscrowConfirmation({ onConfirm, onBack }) {
  const [step, setStep]       = useState(1); // 1=review, 2=payment, 3=success
  const [method, setMethod]   = useState("card");
  const [agreed, setAgreed]   = useState(false);
  const [loading, setLoading] = useState(false);

  const PROJECT = {
    title: "Automatización de pipeline de ventas",
    expert: { name:"Valentina Ríos", avatar:"VR", tier:"elite", rating:4.98 },
    milestones: [
      { name:"Auditoría del proceso actual", amount:400,  days:7  },
      { name:"Configuración del sistema IA", amount:1200, days:21 },
      { name:"Capacitación del equipo",      amount:600,  days:35 },
      { name:"Soporte post-lanzamiento",     amount:600,  days:42 },
    ],
    total: 2800,
    commission: 420,
    expertReceives: 2380,
  };

  const handlePay = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep(3); }, 2200);
  };

  if (step === 3) return (
    <div style={{ maxWidth:540, margin:"0 auto", padding:"60px 24px", textAlign:"center",
      animation:"slideUp 0.4s ease" }}>
      <div style={{ width:72, height:72, borderRadius:20, background:C.greenBg,
        border:`2px solid ${C.greenBd}`, display:"flex", alignItems:"center",
        justifyContent:"center", fontSize:32, margin:"0 auto 24px" }}>
        🔒
      </div>
      <h2 style={{ fontSize:28, fontWeight:700, letterSpacing:"-1px", marginBottom:10 }}>
        Pago en escrow confirmado
      </h2>
      <p style={{ fontSize:15, color:"#555", lineHeight:1.75, marginBottom:28 }}>
        <strong>$2,800</strong> están protegidos en escrow. Valentina ya fue notificada y empezará en las próximas horas.
      </p>

      {/* Escrow explanation */}
      <Card style={{ padding:24, marginBottom:20, textAlign:"left" }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.muted, textTransform:"uppercase",
          letterSpacing:"0.07em", marginBottom:14 }}>
          Cómo funciona tu escrow
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
          {[
            ["🔒","Ahora",      "Tu dinero está bloqueado y protegido — nadie puede tomarlo sin tu aprobación"],
            ["⚙","En progreso", "Valentina trabaja en cada hito y marca cuando entrega"],
            ["✓","Revisión",    "Tienes 72h para aprobar cada entrega o disputarla"],
            ["💰","Liberación", "Al aprobar, el pago del hito va a Valentina automáticamente"],
          ].map(([icon,time,desc],i) => (
            <div key={i} style={{ display:"flex", gap:12, padding:"11px 0",
              borderBottom: i<3?`1px solid ${C.subtle}`:"none", alignItems:"flex-start" }}>
              <span style={{ fontSize:18, flexShrink:0 }}>{icon}</span>
              <div>
                <div style={{ fontSize:13, fontWeight:700, marginBottom:2 }}>{time}</div>
                <div style={{ fontSize:13, color:"#666", lineHeight:1.5 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Btn onClick={onConfirm||(() => {})} variant="dark" full>
        Ir a mi dashboard →
      </Btn>
    </div>
  );

  return (
    <div style={{ maxWidth:800, margin:"0 auto", padding:"40px 28px 80px" }}>
      {/* Steps */}
      <div style={{ display:"flex", gap:6, marginBottom:32, alignItems:"center" }}>
        {[["Revisa el acuerdo","📋"],["Método de pago","💳"]].map(([label,icon],i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:6, flex:1 }}>
            <div style={{ width:30, height:30, borderRadius:8,
              background: step>i+1?C.ink:step===i+1?C.ink:C.subtle,
              color: step>=i+1?"#fff":C.muted,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:12, fontWeight:700, flexShrink:0, transition:"all 0.2s" }}>
              {step>i+1?"✓":icon}
            </div>
            <span style={{ fontSize:13, fontWeight:step===i+1?650:500,
              color: step===i+1?C.ink:C.muted }}>{label}</span>
            {i<1 && <div style={{ flex:1, height:2,
              background:step>1?C.ink:C.border, borderRadius:1, marginLeft:8 }} />}
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:24 }}>
        {/* Main */}
        <div>
          {step === 1 && (
            <div style={{ animation:"slideUp 0.25s ease" }}>
              <Card style={{ padding:28, marginBottom:16 }}>
                <div style={{ fontSize:11, fontWeight:700, color:C.muted,
                  textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:14 }}>
                  Resumen del proyecto
                </div>
                <h2 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.5px", marginBottom:16 }}>
                  {PROJECT.title}
                </h2>

                {/* Expert */}
                <div style={{ display:"flex", gap:12, alignItems:"center",
                  background:C.subtle, borderRadius:10, padding:"12px 14px", marginBottom:20 }}>
                  <Avatar initials={PROJECT.expert.avatar} size={40} tier={PROJECT.expert.tier} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:700 }}>{PROJECT.expert.name}</div>
                    <div style={{ fontSize:12.5, color:C.muted }}>
                      ⭐ {PROJECT.expert.rating} · <TierBadge tier={PROJECT.expert.tier} />
                    </div>
                  </div>
                  <div style={{ background:C.greenBg, color:C.green, border:`1px solid ${C.greenBd}`,
                    padding:"4px 10px", borderRadius:6, fontSize:12.5, fontWeight:700 }}>
                    ✓ Verificada
                  </div>
                </div>

                {/* Milestones */}
                <div style={{ fontSize:11, fontWeight:700, color:C.muted,
                  textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:10 }}>
                  Hitos del proyecto
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:20 }}>
                  {PROJECT.milestones.map((m,i) => (
                    <div key={i} style={{ display:"flex", justifyContent:"space-between",
                      alignItems:"center", background:"#fff", border:`1px solid ${C.border}`,
                      borderRadius:9, padding:"11px 14px" }}>
                      <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                        <div style={{ width:24, height:24, borderRadius:6,
                          background:C.subtle, display:"flex", alignItems:"center",
                          justifyContent:"center", fontSize:11, fontWeight:800, color:C.muted }}>
                          {i+1}
                        </div>
                        <div>
                          <div style={{ fontSize:13.5, fontWeight:600 }}>{m.name}</div>
                          <div style={{ fontSize:12, color:C.muted }}>Día {m.days}</div>
                        </div>
                      </div>
                      <div style={{ fontSize:14, fontWeight:700 }}>${m.amount}</div>
                    </div>
                  ))}
                </div>

                {/* Agreement */}
                <div style={{ background:C.amberBg, border:`1px solid ${C.amberBd}`,
                  borderRadius:10, padding:"14px 16px", marginBottom:16 }}>
                  <div style={{ fontSize:12.5, fontWeight:700, color:"#92400E", marginBottom:6 }}>
                    ⚖ Cómo funciona el escrow
                  </div>
                  <div style={{ fontSize:13, color:"#374151", lineHeight:1.65 }}>
                    Tu pago completo queda bloqueado en escrow. Se libera <strong>hito por hito</strong> solo cuando tú apruebas cada entrega. Tienes <strong>72 horas</strong> para revisar antes de la liberación automática. Si hay un problema, puedes disputar y NexusAI media en máximo 48h.
                  </div>
                </div>

                <div onClick={()=>setAgreed(v=>!v)}
                  style={{ display:"flex", gap:10, alignItems:"flex-start", cursor:"pointer" }}>
                  <div style={{ width:20, height:20, borderRadius:5,
                    border:`1.5px solid ${agreed?C.ink:C.border}`,
                    background:agreed?C.ink:"#fff",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    flexShrink:0, marginTop:1, transition:"all 0.15s" }}>
                    {agreed && <span style={{ color:"#fff", fontSize:12, fontWeight:900 }}>✓</span>}
                  </div>
                  <span style={{ fontSize:13.5, color:"#374151", lineHeight:1.6 }}>
                    Entiendo que mi pago quedará en escrow y se liberará según los hitos acordados. Acepto los <span style={{ color:C.blue, textDecoration:"underline" }}>términos de NexusAI</span>.
                  </span>
                </div>
              </Card>

              <div style={{ display:"flex", gap:10 }}>
                <Btn onClick={onBack||(() => {})} variant="ghost">← Volver</Btn>
                <Btn onClick={()=>setStep(2)} disabled={!agreed} variant="dark" full>
                  Continuar al pago →
                </Btn>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ animation:"slideUp 0.25s ease" }}>
              <Card style={{ padding:28, marginBottom:16 }}>
                <div style={{ fontSize:11, fontWeight:700, color:C.muted,
                  textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:16 }}>
                  Método de pago
                </div>

                {/* Method selector */}
                <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:22 }}>
                  {[
                    { id:"card",   icon:"💳", label:"Tarjeta de crédito / débito", sub:"Visa, Mastercard, American Express" },
                    { id:"bank",   icon:"🏦", label:"Transferencia bancaria",       sub:"ACH, SEPA, wire transfer" },
                    { id:"paypal", icon:"🔵", label:"PayPal",                       sub:"Cuenta PayPal o tarjeta" },
                  ].map(m => (
                    <div key={m.id} onClick={()=>setMethod(m.id)}
                      style={{ border:`1.5px solid ${method===m.id?C.ink:C.border}`,
                        borderRadius:11, padding:"14px 16px", cursor:"pointer",
                        background: method===m.id?"#FAFAFA":"#fff",
                        display:"flex", gap:12, alignItems:"center", transition:"all 0.15s" }}>
                      <span style={{ fontSize:22 }}>{m.icon}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:14, fontWeight:650 }}>{m.label}</div>
                        <div style={{ fontSize:12.5, color:C.muted }}>{m.sub}</div>
                      </div>
                      <div style={{ width:20, height:20, borderRadius:"50%",
                        border:`2px solid ${method===m.id?C.ink:C.border}`,
                        background:method===m.id?C.ink:"#fff",
                        display:"flex", alignItems:"center", justifyContent:"center",
                        transition:"all 0.2s" }}>
                        {method===m.id && <span style={{ width:8, height:8, borderRadius:"50%",
                          background:"#fff", display:"block" }} />}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Card form */}
                {method==="card" && (
                  <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                    <div>
                      <label style={{ fontSize:12.5, fontWeight:650, color:"#444",
                        display:"block", marginBottom:5 }}>Número de tarjeta</label>
                      <input placeholder="4242 4242 4242 4242" defaultValue="4242 4242 4242 4242"
                        style={{ width:"100%", background:C.subtle, border:`1px solid ${C.border}`,
                          borderRadius:8, padding:"11px 14px", fontSize:14,
                          fontFamily:"inherit", outline:"none", letterSpacing:"1px" }} />
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                      <div>
                        <label style={{ fontSize:12.5, fontWeight:650, color:"#444",
                          display:"block", marginBottom:5 }}>Vencimiento</label>
                        <input placeholder="MM/AA" defaultValue="12/27"
                          style={{ width:"100%", background:C.subtle, border:`1px solid ${C.border}`,
                            borderRadius:8, padding:"11px 14px", fontSize:14,
                            fontFamily:"inherit", outline:"none" }} />
                      </div>
                      <div>
                        <label style={{ fontSize:12.5, fontWeight:650, color:"#444",
                          display:"block", marginBottom:5 }}>CVV</label>
                        <input placeholder="123" defaultValue="123" type="password"
                          style={{ width:"100%", background:C.subtle, border:`1px solid ${C.border}`,
                            borderRadius:8, padding:"11px 14px", fontSize:14,
                            fontFamily:"inherit", outline:"none" }} />
                      </div>
                    </div>
                  </div>
                )}

                {method==="bank" && (
                  <div style={{ background:C.blueBg, border:`1px solid ${C.blueBd}`,
                    borderRadius:10, padding:"14px 16px" }}>
                    <div style={{ fontSize:13.5, color:"#1E40AF", lineHeight:1.65 }}>
                      Recibirás las instrucciones de transferencia por email. Tu proyecto se activa cuando el pago se confirme (1-3 días hábiles).
                    </div>
                  </div>
                )}

                <div style={{ background:C.greenBg, border:`1px solid ${C.greenBd}`,
                  borderRadius:9, padding:"11px 14px", marginTop:16,
                  display:"flex", gap:8, alignItems:"center" }}>
                  <span style={{ fontSize:16 }}>🔒</span>
                  <span style={{ fontSize:13, color:C.green, fontWeight:600 }}>
                    Pago procesado por Stripe. Encriptación SSL 256-bit. NexusAI nunca almacena datos de tarjeta.
                  </span>
                </div>
              </Card>

              <div style={{ display:"flex", gap:10 }}>
                <Btn onClick={()=>setStep(1)} variant="ghost">← Volver</Btn>
                <Btn onClick={handlePay} variant="green" full disabled={loading}>
                  {loading ? "Procesando..." : `Pagar $${PROJECT.total.toLocaleString()} en escrow →`}
                </Btn>
              </div>
            </div>
          )}
        </div>

        {/* Summary sidebar */}
        <Card style={{ padding:22, position:"sticky", top:80, alignSelf:"flex-start" }}>
          <div style={{ fontSize:11, fontWeight:700, color:C.muted,
            textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:14 }}>
            Resumen de pago
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
            {[
              ["Subtotal del proyecto", `$${PROJECT.total.toLocaleString()}`],
              ["Comisión NexusAI (15%)", `-$${PROJECT.commission}`],
              ["El experto recibe", `$${PROJECT.expertReceives.toLocaleString()}`],
            ].map(([l,v],i) => (
              <div key={i} style={{ display:"flex", justifyContent:"space-between",
                padding:"7px 0",
                borderBottom: i<2?`1px solid ${C.subtle}`:"none" }}>
                <span style={{ fontSize:13, color: i===2?C.muted:"#374151" }}>{l}</span>
                <span style={{ fontSize:13, fontWeight:i===2?500:650,
                  color: i===2?C.muted:"#0A0A0A" }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ background:C.ink, color:"#fff", borderRadius:10,
            padding:"14px 16px", textAlign:"center", marginBottom:16 }}>
            <div style={{ fontSize:12, opacity:0.6, marginBottom:3 }}>Total en escrow</div>
            <div style={{ fontSize:26, fontWeight:800, letterSpacing:"-1px" }}>
              $2,800
            </div>
            <div style={{ fontSize:12, opacity:0.6, marginTop:2 }}>USD · Protegido hasta tu aprobación</div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
            {["🔒 Pago 100% protegido en escrow","✓ Liberación solo con tu aprobación","⚖ Disputa protegida por NexusAI","↩ Reembolso si el proyecto no inicia"].map(t => (
              <div key={t} style={{ fontSize:12.5, color:C.muted, display:"flex", gap:7 }}>
                {t}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── 3. PROJECT COMPLETED + REVIEW ───────────────────────────────────────────
function ProjectCompleted({ onDone }) {
  const [rating,  setRating]  = useState(0);
  const [hover,   setHover]   = useState(0);
  const [review,  setReview]  = useState("");
  const [tags,    setTags]    = useState([]);
  const [rehire,  setRehire]  = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const TAG_OPTIONS = ["Entregó a tiempo","Comunicación excelente","Resultados superiores","Muy profesional","Recomendaría 100%","Superó expectativas"];

  if (submitted) return (
    <div style={{ maxWidth:500, margin:"0 auto", padding:"80px 24px", textAlign:"center",
      animation:"slideUp 0.4s ease" }}>
      <div style={{ fontSize:48, marginBottom:16 }}>🎉</div>
      <h2 style={{ fontSize:26, fontWeight:700, letterSpacing:"-0.8px", marginBottom:10 }}>
        ¡Proyecto completado!
      </h2>
      <p style={{ fontSize:15, color:"#555", lineHeight:1.75, marginBottom:28 }}>
        Tu reseña ayuda a mantener la calidad de NexusAI y le da visibilidad a Valentina para futuros proyectos.
      </p>
      {rehire && (
        <div style={{ background:C.greenBg, border:`1px solid ${C.greenBd}`,
          borderRadius:12, padding:"14px 18px", marginBottom:20 }}>
          <div style={{ fontSize:14, color:C.green, fontWeight:650 }}>
            ✓ Valentina fue notificada de tu interés. Te contactará pronto para el siguiente proyecto.
          </div>
        </div>
      )}
      <Btn onClick={onDone||(() => {})} variant="dark" full>Ir al dashboard →</Btn>
    </div>
  );

  return (
    <div style={{ maxWidth:600, margin:"0 auto", padding:"48px 24px 80px" }}>
      {/* Celebration header */}
      <div style={{ textAlign:"center", marginBottom:36 }}>
        <div style={{ fontSize:44, marginBottom:14 }}>✦</div>
        <h1 style={{ fontSize:30, fontWeight:700, letterSpacing:"-1.2px", marginBottom:8 }}>
          Proyecto completado
        </h1>
        <p style={{ fontSize:15, color:"#555", lineHeight:1.7 }}>
          Automatización de pipeline de ventas · 6 semanas · $2,800
        </p>
      </div>

      {/* Expert recap */}
      <Card style={{ padding:22, marginBottom:20 }}>
        <div style={{ display:"flex", gap:14, alignItems:"center" }}>
          <Avatar initials="VR" size={52} tier="elite" />
          <div style={{ flex:1 }}>
            <div style={{ fontSize:16, fontWeight:700, marginBottom:3 }}>Valentina Ríos</div>
            <div style={{ fontSize:13.5, color:"#555" }}>AI Sales Systems · Elite</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:12, color:C.muted, marginBottom:4 }}>Proyectos juntos</div>
            <div style={{ fontSize:20, fontWeight:800 }}>1</div>
          </div>
        </div>
      </Card>

      {/* Rating */}
      <Card style={{ padding:28, marginBottom:16 }}>
        <div style={{ textAlign:"center", marginBottom:20 }}>
          <div style={{ fontSize:14, fontWeight:650, color:"#374151", marginBottom:16 }}>
            ¿Cómo calificarías tu experiencia con Valentina?
          </div>
          <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
            {[1,2,3,4,5].map(s => (
              <span key={s}
                onMouseEnter={()=>setHover(s)}
                onMouseLeave={()=>setHover(0)}
                onClick={()=>setRating(s)}
                style={{ fontSize:40, cursor:"pointer",
                  color: (hover||rating) >= s ? "#F59E0B" : C.border,
                  transition:"color 0.1s, transform 0.1s",
                  transform: hover===s?"scale(1.2)":"scale(1)" }}>
                ★
              </span>
            ))}
          </div>
          {rating > 0 && (
            <div style={{ fontSize:14, fontWeight:650, marginTop:10, color:C.ink }}>
              {rating===5?"Excelente — superó todas las expectativas":
               rating===4?"Muy bueno — cumplió lo prometido":
               rating===3?"Bueno — con algunas áreas de mejora":
               rating===2?"Regular — por debajo de lo esperado":
               "Decepcionante — no cumplió lo acordado"}
            </div>
          )}
        </div>

        {/* Tags */}
        {rating >= 4 && (
          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:13, fontWeight:650, color:"#374151",
              marginBottom:10, textAlign:"center" }}>
              ¿Qué destacas? (opcional)
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
              {TAG_OPTIONS.map(t => (
                <div key={t} onClick={()=>setTags(p=>p.includes(t)?p.filter(x=>x!==t):[...p,t])}
                  style={{ border:`1.5px solid ${tags.includes(t)?C.ink:C.border}`,
                    borderRadius:20, padding:"6px 14px", cursor:"pointer",
                    background: tags.includes(t)?C.ink:"#fff",
                    fontSize:13, fontWeight:tags.includes(t)?650:500,
                    color: tags.includes(t)?"#fff":"#374151",
                    transition:"all 0.15s" }}>
                  {tags.includes(t)?"✓ ":""}{t}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Written review */}
        <div style={{ marginBottom:20 }}>
          <label style={{ fontSize:13, fontWeight:650, color:"#374151",
            display:"block", marginBottom:8 }}>
            Cuéntale a otras empresas qué resultado obtuviste
            <span style={{ color:C.muted, fontWeight:400 }}> (opcional)</span>
          </label>
          <textarea value={review} onChange={e=>setReview(e.target.value)} rows={4}
            placeholder="Ej: Valentina transformó completamente nuestro proceso de ventas. En 6 semanas pasamos de 20 a 58 demos por mes gracias al pipeline automatizado..."
            style={{ width:"100%", background:C.subtle, border:`1px solid ${C.border}`,
              borderRadius:9, padding:"12px 14px", fontSize:14, fontFamily:"inherit",
              resize:"none", outline:"none", lineHeight:1.65, color:C.ink }} />
        </div>

        {/* Rehire */}
        <div style={{ background:C.subtle, borderRadius:10, padding:"14px 16px", marginBottom:20 }}>
          <div style={{ fontSize:13.5, fontWeight:650, marginBottom:10 }}>
            ¿Te interesaría trabajar con Valentina de nuevo?
          </div>
          <div style={{ display:"flex", gap:8 }}>
            {[["yes","Sí, me interesa"],["maybe","Lo pensaría"],["no","Por ahora no"]].map(([v,l]) => (
              <div key={v} onClick={()=>setRehire(v)}
                style={{ flex:1, border:`1.5px solid ${rehire===v?C.ink:C.border}`,
                  borderRadius:8, padding:"10px", cursor:"pointer", textAlign:"center",
                  background: rehire===v?C.ink:"#fff",
                  fontSize:13, fontWeight:rehire===v?650:500,
                  color: rehire===v?"#fff":"#374151",
                  transition:"all 0.15s" }}>
                {l}
              </div>
            ))}
          </div>
        </div>

        <Btn onClick={()=>setSubmitted(true)} disabled={rating===0} variant="dark" full>
          {rating===0?"Selecciona una calificación":"Publicar reseña →"}
        </Btn>
      </Card>

      <p style={{ fontSize:12.5, color:C.muted, textAlign:"center" }}>
        Tu reseña aparece públicamente en el perfil de Valentina. Solo puedes dejar una reseña por proyecto.
      </p>
    </div>
  );
}

// ─── 4. EMPTY STATES ─────────────────────────────────────────────────────────
function EmptyState({ icon, title, desc, action, onAction, style={} }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"center", padding:"64px 24px", textAlign:"center", ...style }}>
      <div style={{ fontSize:40, marginBottom:16 }}>{icon}</div>
      <h3 style={{ fontSize:18, fontWeight:700, letterSpacing:"-0.4px", marginBottom:8 }}>{title}</h3>
      <p style={{ fontSize:14.5, color:C.muted, maxWidth:340, lineHeight:1.7, marginBottom:action?24:0 }}>{desc}</p>
      {action && <Btn onClick={onAction} variant="dark">{action}</Btn>}
    </div>
  );
}

function EmptyStatesGallery() {
  const states = [
    {
      context:"Dashboard empresa — sin proyectos",
      content: <EmptyState icon="📋" title="Aún no tienes proyectos"
        desc="Publica tu primer proyecto y en menos de 24h te hacemos match con el experto ideal."
        action="Publicar un proyecto →" />
    },
    {
      context:"Dashboard experto — sin proyectos recibidos",
      content: <EmptyState icon="📥" title="Aún no tienes proyectos"
        desc="Completa tu perfil al 100% para empezar a aparecer en los matches. Los perfiles completos reciben proyectos 4x más rápido."
        action="Completar mi perfil →" />
    },
    {
      context:"Chat — conversación nueva",
      content: <EmptyState icon="💬" title="Comienza la conversación"
        desc="Este es tu espacio directo con Valentina. Comparte contexto del proyecto, archivos y coordina los detalles."
        action={undefined} />
    },
    {
      context:"Portafolio vacío",
      content: <EmptyState icon="🎬" title="Tu portafolio está vacío"
        desc="Los expertos con 3+ trabajos en su portafolio reciben 5x más contactos. Sube tus mejores proyectos."
        action="Agregar primer trabajo →" />
    },
    {
      context:"Notificaciones — sin nuevas",
      content: <EmptyState icon="🔔" title="Todo al día"
        desc="No tienes notificaciones pendientes. Te avisaremos cuando haya algo que requiera tu atención."
        action={undefined} />
    },
    {
      context:"Admin — sin disputas",
      content: <EmptyState icon="⚖" title="Sin disputas activas"
        desc="Excelente. No hay disputas abiertas en este momento. Aparecerán aquí si algún proyecto escala."
        action={undefined} />
    },
  ];

  return (
    <div style={{ maxWidth:1000, margin:"0 auto", padding:"40px 28px 80px" }}>
      <div style={{ marginBottom:32 }}>
        <h2 style={{ fontSize:26, fontWeight:700, letterSpacing:"-0.8px", marginBottom:6 }}>
          Estados vacíos
        </h2>
        <p style={{ fontSize:14.5, color:C.muted }}>
          Cada estado vacío es una oportunidad de guiar al usuario. Nunca dejes una pantalla sin dirección.
        </p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {states.map((s,i) => (
          <Card key={i}>
            <div style={{ padding:"10px 16px", borderBottom:`1px solid ${C.subtle}`,
              background:C.subtle, borderRadius:"14px 14px 0 0" }}>
              <span style={{ fontSize:12, fontWeight:700, color:C.muted,
                textTransform:"uppercase", letterSpacing:"0.06em" }}>
                {s.context}
              </span>
            </div>
            {s.content}
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── 5. 404 PAGE ──────────────────────────────────────────────────────────────
function NotFound({ onHome }) {
  const [count, setCount] = useState(8);
  useEffect(() => {
    if (count <= 0) return;
    const t = setTimeout(() => setCount(c=>c-1), 1000);
    return () => clearTimeout(t);
  }, [count]);

  return (
    <div style={{ minHeight:"calc(100vh - 58px)", display:"flex", alignItems:"center",
      justifyContent:"center", padding:32 }}>
      <div style={{ maxWidth:480, textAlign:"center", animation:"slideUp 0.4s ease" }}>
        {/* Big 404 */}
        <div style={{ position:"relative", marginBottom:28 }}>
          <div style={{ fontSize:120, fontWeight:800, letterSpacing:"-8px",
            color:C.subtle, lineHeight:1, userSelect:"none" }}>
            404
          </div>
          <div style={{ position:"absolute", inset:0, display:"flex",
            alignItems:"center", justifyContent:"center", fontSize:40 }}>
            ✦
          </div>
        </div>

        <h1 style={{ fontSize:28, fontWeight:700, letterSpacing:"-0.8px", marginBottom:10 }}>
          Esta página no existe
        </h1>
        <p style={{ fontSize:15, color:C.muted, lineHeight:1.75, marginBottom:32 }}>
          El enlace que seguiste puede haber expirado, o la página fue movida.
          No perdiste nada importante.
        </p>

        <div style={{ display:"flex", flexDirection:"column", gap:10, alignItems:"center" }}>
          <Btn onClick={onHome||(() => {})} variant="dark">
            Volver al inicio
          </Btn>
          <div style={{ fontSize:13, color:C.muted, marginTop:4 }}>
            {count > 0
              ? `Redirigiendo automáticamente en ${count}s...`
              : "Redirigiendo..."}
          </div>
        </div>

        {/* Suggestions */}
        <div style={{ marginTop:36, paddingTop:28, borderTop:`1px solid ${C.border}` }}>
          <div style={{ fontSize:12.5, fontWeight:700, color:C.muted,
            textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:14 }}>
            Puede que buscabas
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
            {["🔍 Buscar expertos","📋 Mis proyectos","👤 Mi perfil","💬 Soporte"].map(l => (
              <button key={l} onClick={onHome}
                style={{ background:"#fff", border:`1px solid ${C.border}`,
                  padding:"8px 16px", borderRadius:8, fontSize:13.5,
                  cursor:"pointer", fontFamily:"inherit", color:"#374151",
                  fontWeight:500, transition:"all 0.15s" }}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
const SCREENS = [
  { id:"directory", label:"📋 Directorio"   },
  { id:"escrow",    label:"🔒 Escrow"        },
  { id:"completed", label:"✓ Completado"    },
  { id:"empty",     label:"◻ Estados vacíos"},
  { id:"404",       label:"✦ 404"           },
];

export default function App() {
  const [screen, setScreen] = useState("directory");

  return (
    <div style={{ fontFamily:"'Inter', system-ui, sans-serif",
      background:C.paper, color:C.ink, minHeight:"100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes slideUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:#FAFAFA}
        ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:50,
        background:"rgba(250,250,250,0.94)", backdropFilter:"blur(16px)",
        borderBottom:`1px solid ${C.border}`, padding:"0 28px",
        height:56, display:"flex", alignItems:"center",
        justifyContent:"space-between", flexShrink:0 }}>

        <div style={{ display:"flex", alignItems:"center", gap:18 }}>
          <div style={{ display:"flex", alignItems:"center", gap:7 }}>
            <div style={{ width:26, height:26, background:C.ink, borderRadius:6,
              display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:13, fontWeight:800 }}>N</span>
            </div>
            <span style={{ fontWeight:700, fontSize:14.5, letterSpacing:"-0.3px" }}>NexusAI</span>
          </div>

          {/* Screen switcher */}
          <div style={{ display:"flex", background:C.subtle,
            borderRadius:8, padding:3, gap:2 }}>
            {SCREENS.map(s => (
              <button key={s.id} onClick={()=>setScreen(s.id)}
                style={{ background: screen===s.id?"#fff":"transparent",
                  border: screen===s.id?`1px solid ${C.border}`:"1px solid transparent",
                  borderRadius:6, padding:"4px 12px", fontSize:12,
                  fontWeight: screen===s.id?650:500, cursor:"pointer",
                  fontFamily:"inherit",
                  color: screen===s.id?C.ink:"#888",
                  boxShadow: screen===s.id?"0 1px 3px rgba(0,0,0,0.07)":"none",
                  transition:"all 0.15s", whiteSpace:"nowrap" }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ fontSize:12.5, color:C.muted, fontWeight:500 }}>
          Pantallas pendientes · Frontend completo
        </div>
      </nav>

      {/* SCREEN */}
      <div key={screen} style={{ animation:"fadeIn 0.2s ease" }}>
        {screen==="directory" && <ExpertDirectory onHire={()=>setScreen("escrow")} />}
        {screen==="escrow"    && <EscrowConfirmation onConfirm={()=>setScreen("completed")} onBack={()=>setScreen("directory")} />}
        {screen==="completed" && <ProjectCompleted onDone={()=>setScreen("directory")} />}
        {screen==="empty"     && <EmptyStatesGallery />}
        {screen==="404"       && <NotFound onHome={()=>setScreen("directory")} />}
      </div>
    </div>
  );
}
