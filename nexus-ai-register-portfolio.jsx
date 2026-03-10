import { useState, useRef } from "react";

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const TIERS = {
  spark: { label:"Spark", color:"#16A34A", bg:"#F0FDF4", border:"#BBF7D0" },
  pro:   { label:"Pro",   color:"#2563EB", bg:"#EFF6FF", border:"#BFDBFE" },
  elite: { label:"Elite", color:"#9333EA", bg:"#FAF5FF", border:"#E9D5FF" },
};

// ─── PORTFOLIO TYPES ──────────────────────────────────────────────────────────
// Each expert type has a different portfolio format
const EXPERT_TYPES = [
  {
    id:"ugc",
    label:"Contenido / UGC / Video",
    icon:"🎬",
    portfolio:{
      type:"video",
      title:"Muestra tus videos",
      desc:"Sube o enlaza tus mejores trabajos. Las empresas deciden en segundos viendo el trabajo real.",
      formats:["Video corto (TikTok/Reels)","Video publicitario","UGC de producto","Tutorial/educativo"],
      tips:["Muestra los primeros 5 segundos más fuertes — ahí se decide todo","Incluye siempre el brief o contexto del video","Si tienes métricas (views, conversiones), agrégalas"],
      uploadTypes:["mp4","mov","Enlace YouTube","Enlace TikTok","Enlace Instagram"],
    },
  },
  {
    id:"design",
    label:"Diseño / Creativos con IA",
    icon:"🎨",
    portfolio:{
      type:"image",
      title:"Muestra tus diseños",
      desc:"Las imágenes hablan más que cualquier descripción. Incluye el contexto de cada pieza.",
      formats:["Piezas para redes sociales","Identidad visual","Ads creativos","Motion graphics"],
      tips:["Muestra antes/después cuando sea posible","Incluye el objetivo de negocio de cada pieza","Agrupa por tipo de proyecto, no por herramienta"],
      uploadTypes:["jpg","png","gif","Enlace Behance","Enlace Dribbble","Enlace Figma"],
    },
  },
  {
    id:"automation",
    label:"Automatización / Workflows",
    icon:"⚙",
    portfolio:{
      type:"case",
      title:"Documenta tus automatizaciones",
      desc:"Las automatizaciones no se ven — se explican con resultados. Un buen caso es mejor que mil screenshots.",
      formats:["Flujo de automatización","Integración de sistemas","Dashboard de IA","Bot / Agente"],
      tips:["Incluye el antes (proceso manual) y el después (proceso automatizado)","Cuantifica el tiempo ahorrado o el costo reducido","Un diagrama del flujo vale más que texto"],
      uploadTypes:["Screenshot del flujo","PDF de documentación","Enlace Loom (video explicativo)","Enlace Make/Zapier"],
    },
  },
  {
    id:"sales",
    label:"Ventas / CRM con IA",
    icon:"📊",
    portfolio:{
      type:"metrics",
      title:"Muestra tus resultados",
      desc:"En ventas, los números son todo. Muestra dashboards, comparativas y resultados verificables.",
      formats:["Dashboard de pipeline","Reporte de lead scoring","Resultados de outreach","Análisis de conversión"],
      tips:["Usa comparativas: antes vs después con fechas reales","Anonimiza datos sensibles del cliente (con su permiso)","Un video Loom explicando el sistema vale oro"],
      uploadTypes:["Screenshot del dashboard","PDF de resultados","Enlace Loom","CSV anonimizado"],
    },
  },
  {
    id:"marketing",
    label:"Marketing con IA",
    icon:"📣",
    portfolio:{
      type:"mixed",
      title:"Muestra tus campañas",
      desc:"Combina creativos, métricas y contexto. La empresa quiere ver que entiendes tanto el arte como los números.",
      formats:["Campaña completa","Análisis de audiencia","Email sequence","Estrategia de contenido"],
      tips:["Muestra la estrategia + los creativos + los resultados juntos","Incluye el objetivo de negocio, no solo el resultado de marketing","Las campañas fallidas bien documentadas también generan confianza"],
      uploadTypes:["Imagen/PDF","Métricas (screenshot)","Enlace al caso completo","Enlace Notion/Slides"],
    },
  },
  {
    id:"cx",
    label:"Atención al cliente / Chatbots",
    icon:"💬",
    portfolio:{
      type:"demo",
      title:"Demuestra tus agentes",
      desc:"Los chatbots se prueban, no se describen. Un enlace a un demo en vivo vale más que cualquier texto.",
      formats:["Demo de chatbot","Agente de soporte","FAQ automatizado","Voice bot"],
      tips:["Si puedes dar acceso a un demo en vivo, hazlo — convierte 10x más","Incluye el porcentaje de consultas resueltas sin humano","Muestra conversaciones reales (anonimizadas)"],
      uploadTypes:["Enlace a demo en vivo","Screenshot de conversaciones","Enlace Loom","Video de pantalla"],
    },
  },
];

// ─── MOCK PORTFOLIO ITEMS ─────────────────────────────────────────────────────
const MOCK_PORTFOLIO = {
  ugc: [
    { id:1, title:"UGC producto skincare — TikTok", type:"video", thumbnail:"🎬", views:"124k views", client:"BeautyBrand", result:"3.2% CTR (avg. mercado: 0.8%)", tags:["TikTok","UGC","Skincare"] },
    { id:2, title:"Video publicitario — lanzamiento app", type:"video", thumbnail:"📱", views:"58k views", client:"FinTech startup", result:"CPA reducido 40%", tags:["Meta Ads","Video","App"] },
    { id:3, title:"Tutorial educativo con CapCut AI", type:"video", thumbnail:"🎓", views:"89k views", client:"EdTech LATAM", result:"Tiempo producción: 8h → 45min", tags:["YouTube","Tutorial","IA"] },
  ],
  automation: [
    { id:1, title:"Pipeline de ventas automatizado", type:"case", thumbnail:"⚙", client:"SaaS B2B", result:"20h/semana ahorradas al equipo", tags:["Make.com","HubSpot","GPT"] },
    { id:2, title:"Sistema de reportes automáticos", type:"case", thumbnail:"📊", client:"E-commerce", result:"Reportes diarios sin intervención humana", tags:["Zapier","Google Sheets","API"] },
  ],
  sales: [
    { id:1, title:"Lead scoring con IA predictiva", type:"metrics", thumbnail:"📈", client:"SaaS Regional", result:"Cierre: 11% → 29% en 6 semanas", tags:["HubSpot","GPT","Scoring"] },
    { id:2, title:"Outreach hiperpersonalizado", type:"metrics", thumbnail:"📧", client:"Agencia B2B", result:"Reply rate: 3% → 18%", tags:["Clay","Apollo","IA"] },
  ],
};

// ─── SHARED ───────────────────────────────────────────────────────────────────
function TierBadge({ tier }) {
  const t = TIERS[tier];
  return <span style={{ background:t.bg, color:t.color, border:`1px solid ${t.border}`, padding:"2px 10px", borderRadius:5, fontSize:11, fontWeight:700 }}>{t.label}</span>;
}

function Card({ children, style={} }) {
  return <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:14, ...style }}>{children}</div>;
}

function SLabel({ children, style={} }) {
  return <div style={{ fontSize:11, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10, ...style }}>{children}</div>;
}

function Btn({ children, onClick, variant="dark", full=false, disabled=false, small=false }) {
  const base = { border:"none", borderRadius:8, fontWeight:650, cursor:disabled?"not-allowed":"pointer", fontFamily:"inherit", transition:"all 0.15s", opacity:disabled?0.45:1, width:full?"100%":"auto", display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6 };
  const size = small?{padding:"7px 14px",fontSize:12.5}:{padding:"11px 22px",fontSize:14};
  const styles = {
    dark:   { background:"#0A0A0A", color:"#fff" },
    outline:{ background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB" },
    ghost:  { background:"#F4F4F5", color:"#374151", border:"1px solid transparent" },
    green:  { background:"#15803D", color:"#fff" },
  };
  return <button onClick={onClick} disabled={disabled} style={{...base,...size,...styles[variant]}}>{children}</button>;
}

// ─── FAST REGISTER ────────────────────────────────────────────────────────────
function FastRegister({ onComplete }) {
  const [step, setStep]   = useState(1); // 1=type, 2=basics, 3=proof
  const [data, setData]   = useState({ type:"", tier:"", name:"", email:"", result:"" });
  const [done, setDone]   = useState(false);

  const selectedType = EXPERT_TYPES.find(t=>t.id===data.type);
  const canNext = () => {
    if (step===1) return data.type && data.tier;
    if (step===2) return data.name && data.email;
    if (step===3) return data.result.length > 30;
    return false;
  };

  if (done) return (
    <div style={{ textAlign:"center", padding:"48px 24px", animation:"slideUp 0.4s ease" }}>
      <div style={{ width:64, height:64, background:"#F0FDF4", border:"2px solid #BBF7D0", borderRadius:18, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, margin:"0 auto 20px" }}>✓</div>
      <h2 style={{ fontSize:24, fontWeight:700, letterSpacing:"-0.8px", marginBottom:10 }}>Aplicación recibida</h2>
      <p style={{ fontSize:15, color:"#555", lineHeight:1.75, maxWidth:400, margin:"0 auto 24px" }}>
        Revisamos tu caso en <strong>48 horas</strong>. Si aprobamos, te enviamos acceso para completar tu perfil completo — paquetes, portafolio y mercados.
      </p>
      <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:12, padding:"16px 20px", maxWidth:360, margin:"0 auto 24px", textAlign:"left" }}>
        <SLabel style={{ marginBottom:10 }}>Lo que viene después si eres aprobado</SLabel>
        {["Completas tu perfil con paquetes y precios","Subes tu portafolio con tus mejores trabajos","Activas los mercados donde quieres trabajar","Tu perfil se publica y empiezas a recibir proyectos"].map((s,i)=>(
          <div key={i} style={{ display:"flex", gap:10, padding:"7px 0", borderBottom: i<3?"1px solid #F3F4F6":"none" }}>
            <span style={{ width:20, height:20, borderRadius:5, background:"#0A0A0A", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800, flexShrink:0 }}>{i+1}</span>
            <span style={{ fontSize:13.5, color:"#374151" }}>{s}</span>
          </div>
        ))}
      </div>
      <Btn onClick={onComplete} variant="dark">Ver cómo completar mi perfil →</Btn>
    </div>
  );

  return (
    <div style={{ maxWidth:560, margin:"0 auto", padding:"40px 24px" }}>
      {/* Friction framing */}
      <div style={{ textAlign:"center", marginBottom:32 }}>
        <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"#FAF5FF", border:"1px solid #E9D5FF", borderRadius:20, padding:"5px 14px", marginBottom:18 }}>
          <span style={{ fontSize:14 }}>✦</span>
          <span style={{ fontSize:12.5, color:"#7C3AED", fontWeight:650 }}>Solo aceptamos al 3% de aplicantes</span>
        </div>
        <h1 style={{ fontSize:32, fontWeight:700, letterSpacing:"-1.2px", marginBottom:10 }}>Aplica como experto</h1>
        <p style={{ fontSize:15, color:"#9CA3AF", lineHeight:1.7 }}>
          2 minutos. Sin CV. Sin formularios largos.<br/>Si pasas la revisión, completamos el perfil juntos.
        </p>
      </div>

      {/* Progress */}
      <div style={{ display:"flex", gap:8, marginBottom:28, alignItems:"center" }}>
        {[1,2,3].map((s,i)=>(
          <div key={s} style={{ display:"flex", alignItems:"center", gap:8, flex: i<2?1:0 }}>
            <div style={{ width:28, height:28, borderRadius:7, background: step>s?"#0A0A0A":step===s?"#0A0A0A":"#F0F0F0", color: step>=s?"#fff":"#9CA3AF", display:"flex", alignItems:"center", justifyContent:"center", fontSize: step>s?12:12, fontWeight:700, transition:"all 0.25s", flexShrink:0 }}>
              {step>s?"✓":s}
            </div>
            {i<2 && <div style={{ flex:1, height:2, background: step>s?"#0A0A0A":"#F0F0F0", borderRadius:1, transition:"background 0.3s" }} />}
          </div>
        ))}
        <span style={{ fontSize:12.5, color:"#9CA3AF", marginLeft:8, whiteSpace:"nowrap" }}>Paso {step} de 3</span>
      </div>

      <Card style={{ padding:28 }}>
        {/* STEP 1 — Type + Tier */}
        {step===1 && (
          <div style={{ animation:"slideUp 0.25s ease" }}>
            <h2 style={{ fontSize:19, fontWeight:700, letterSpacing:"-0.5px", marginBottom:4 }}>¿Qué tipo de experto eres?</h2>
            <p style={{ fontSize:13.5, color:"#9CA3AF", marginBottom:22 }}>Esto define tu portafolio y los proyectos que recibes.</p>

            <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:22 }}>
              {EXPERT_TYPES.map(t=>(
                <div key={t.id} onClick={()=>setData({...data,type:t.id})}
                  style={{ border:`1.5px solid`, borderColor: data.type===t.id?"#0A0A0A":"#E5E7EB", borderRadius:10, padding:"12px 16px", cursor:"pointer", background: data.type===t.id?"#0A0A0A":"#fff", display:"flex", gap:12, alignItems:"center", transition:"all 0.15s" }}>
                  <span style={{ fontSize:22, flexShrink:0 }}>{t.icon}</span>
                  <span style={{ fontSize:14, fontWeight:650, color: data.type===t.id?"#fff":"#0A0A0A" }}>{t.label}</span>
                  {data.type===t.id && <span style={{ marginLeft:"auto", fontSize:14, color:"#fff" }}>✓</span>}
                </div>
              ))}
            </div>

            <div style={{ borderTop:"1px solid #F0F0F0", paddingTop:18 }}>
              <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:10 }}>¿A qué tier aplicas?</label>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                {Object.entries(TIERS).map(([key,t])=>(
                  <div key={key} onClick={()=>setData({...data,tier:key})}
                    style={{ border:`1.5px solid`, borderColor: data.tier===key?t.color:"#E5E7EB", borderRadius:10, padding:"12px 10px", cursor:"pointer", background: data.tier===key?t.bg:"#fff", textAlign:"center", transition:"all 0.15s" }}>
                    <TierBadge tier={key} />
                    <div style={{ fontSize:11.5, color:"#9CA3AF", marginTop:6, lineHeight:1.4 }}>
                      {key==="spark"?"Desde $50/proyecto":key==="pro"?"Desde $300/proyecto":"Desde $1,000/proyecto"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 — Basics */}
        {step===2 && (
          <div style={{ animation:"slideUp 0.25s ease" }}>
            <h2 style={{ fontSize:19, fontWeight:700, letterSpacing:"-0.5px", marginBottom:4 }}>Datos básicos</h2>
            <p style={{ fontSize:13.5, color:"#9CA3AF", marginBottom:22 }}>Solo lo esencial. El perfil completo va después si eres aprobado.</p>
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Nombre completo</label>
                <input value={data.name} onChange={e=>setData({...data,name:e.target.value})} placeholder="Ana García"
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
              </div>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Correo electrónico</label>
                <input value={data.email} onChange={e=>setData({...data,email:e.target.value})} type="email" placeholder="ana@email.com"
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
              </div>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:4 }}>LinkedIn o portafolio</label>
                <div style={{ fontSize:12, color:"#9CA3AF", marginBottom:6 }}>Opcional pero aumenta mucho tus posibilidades de aprobación</div>
                <input value={data.linkedin||""} onChange={e=>setData({...data,linkedin:e.target.value})} placeholder="linkedin.com/in/tuusuario o tuportafolio.com"
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 — One proof */}
        {step===3 && (
          <div style={{ animation:"slideUp 0.25s ease" }}>
            <h2 style={{ fontSize:19, fontWeight:700, letterSpacing:"-0.5px", marginBottom:4 }}>Un resultado real</h2>
            <p style={{ fontSize:13.5, color:"#9CA3AF", marginBottom:8 }}>Esta es la parte más importante. Una sola cosa concreta.</p>

            {selectedType && (
              <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:9, padding:"12px 14px", marginBottom:18, display:"flex", gap:10 }}>
                <span style={{ fontSize:16 }}>{selectedType.icon}</span>
                <div>
                  <div style={{ fontSize:12.5, fontWeight:650, color:"#374151", marginBottom:3 }}>Para expertos en {selectedType.label}:</div>
                  <div style={{ fontSize:13, color:"#555", lineHeight:1.55 }}>
                    {selectedType.id==="ugc"&&"Ej: 'Produje 20 videos UGC para una marca de moda. El video con mejor rendimiento tuvo 340k views y generó $8,000 en ventas en 3 días.'"}
                    {selectedType.id==="automation"&&"Ej: 'Automaticé el proceso de facturación de una pyme con Make.com + GPT. De 8 horas manuales a 0 — cero errores en 3 meses.'"}
                    {selectedType.id==="sales"&&"Ej: 'Implementé lead scoring con HubSpot + IA para una SaaS B2B. Su tasa de cierre pasó de 12% a 31% en 6 semanas.'"}
                    {selectedType.id==="design"&&"Ej: 'Diseñé 30 creativos para campaña de Meta Ads con Midjourney. El ROAS pasó de 1.8x a 4.2x en el primer mes.'"}
                    {selectedType.id==="marketing"&&"Ej: 'Implementé segmentación predictiva con IA para e-commerce. El costo por lead bajó 52% en 45 días.'"}
                    {selectedType.id==="cx"&&"Ej: 'Construí un agente de soporte con RAG para una tienda online. Resuelve el 78% de consultas sin intervención humana.'"}
                  </div>
                </div>
              </div>
            )}

            <textarea value={data.result} onChange={e=>setData({...data,result:e.target.value})} rows={5}
              placeholder="Describe un resultado real concreto que hayas generado. Con números si puedes. Con contexto siempre."
              style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", resize:"none", outline:"none", lineHeight:1.6, color:"#0A0A0A" }} />

            <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
              <span style={{ fontSize:12, color: data.result.length>30?"#15803D":"#9CA3AF" }}>
                {data.result.length > 30 ? "✓ Suficiente para evaluar" : `Mínimo 30 caracteres (${data.result.length}/30)`}
              </span>
              <span style={{ fontSize:12, color:"#9CA3AF" }}>{data.result.length} caracteres</span>
            </div>
          </div>
        )}

        {/* Nav */}
        <div style={{ display:"flex", gap:10, marginTop:24 }}>
          {step > 1 && <Btn onClick={()=>setStep(s=>s-1)} variant="ghost">← Volver</Btn>}
          <Btn onClick={()=>step<3?setStep(s=>s+1):setDone(true)} disabled={!canNext()} variant="dark" full={step===1}>
            {step===3?"Enviar aplicación →":"Continuar →"}
          </Btn>
        </div>
      </Card>

      {/* Trust signals */}
      <div style={{ display:"flex", gap:20, justifyContent:"center", marginTop:20 }}>
        {["🔒 Datos seguros","⏱ Respuesta en 48h","✦ Solo 3% es aceptado"].map(t=>(
          <span key={t} style={{ fontSize:12.5, color:"#9CA3AF" }}>{t}</span>
        ))}
      </div>
    </div>
  );
}

// ─── PORTFOLIO SECTION ────────────────────────────────────────────────────────
function PortfolioSection({ expertType }) {
  const type = EXPERT_TYPES.find(t=>t.id===expertType) || EXPERT_TYPES[0];
  const pf   = type.portfolio;
  const mockItems = MOCK_PORTFOLIO[expertType] || MOCK_PORTFOLIO.ugc;

  const [items, setItems]     = useState(mockItems);
  const [adding, setAdding]   = useState(false);
  const [newItem, setNewItem] = useState({ title:"", result:"", client:"", tags:"", link:"", format:"" });
  const [activeItem, setActiveItem] = useState(null);

  const addItem = () => {
    if (!newItem.title) return;
    setItems(prev=>[...prev,{ id:Date.now(), ...newItem, thumbnail: pf.type==="video"?"🎬":pf.type==="image"?"🖼":pf.type==="case"?"📋":"📊", tags: newItem.tags.split(",").map(t=>t.trim()).filter(Boolean) }]);
    setNewItem({ title:"", result:"", client:"", tags:"", link:"", format:"" });
    setAdding(false);
  };

  return (
    <div style={{ maxWidth:900, margin:"0 auto", padding:"36px 24px 64px" }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6 }}>
            <span style={{ fontSize:22 }}>{type.icon}</span>
            <h2 style={{ fontSize:26, fontWeight:700, letterSpacing:"-0.8px" }}>{pf.title}</h2>
          </div>
          <p style={{ fontSize:14.5, color:"#666", maxWidth:520, lineHeight:1.65 }}>{pf.desc}</p>
        </div>
        <Btn onClick={()=>setAdding(true)} variant="dark">+ Agregar trabajo</Btn>
      </div>

      {/* Tips */}
      <div style={{ background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:12, padding:"14px 18px", marginBottom:24 }}>
        <div style={{ fontSize:12, fontWeight:700, color:"#92400E", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:8 }}>Tips para tu portafolio</div>
        <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
          {pf.tips.map((tip,i)=>(
            <div key={i} style={{ display:"flex", gap:8, fontSize:13.5, color:"#374151" }}>
              <span style={{ color:"#D97706", fontWeight:700, flexShrink:0 }}>→</span>
              {tip}
            </div>
          ))}
        </div>
      </div>

      {/* Upload types */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:24 }}>
        <span style={{ fontSize:12.5, color:"#9CA3AF", fontWeight:600, alignSelf:"center" }}>Formatos aceptados:</span>
        {pf.uploadTypes.map(f=>(
          <span key={f} style={{ background:"#F4F4F5", color:"#374151", border:"1px solid #E5E7EB", padding:"3px 10px", borderRadius:5, fontSize:12.5, fontWeight:500 }}>{f}</span>
        ))}
      </div>

      {/* ADD FORM */}
      {adding && (
        <Card style={{ padding:24, marginBottom:20, border:"1.5px solid #0A0A0A" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:18 }}>
            <h3 style={{ fontSize:16, fontWeight:700 }}>Agregar trabajo</h3>
            <button onClick={()=>setAdding(false)} style={{ background:"#F4F4F5", border:"none", width:28, height:28, borderRadius:6, cursor:"pointer", fontSize:14, color:"#666" }}>✕</button>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:5 }}>Título del proyecto *</label>
                <input value={newItem.title} onChange={e=>setNewItem({...newItem,title:e.target.value})} placeholder={pf.type==="video"?"UGC producto skincare — TikTok":pf.type==="case"?"Pipeline de ventas automatizado":"Lead scoring con IA"}
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 13px", fontSize:14, fontFamily:"inherit", outline:"none" }} />
              </div>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:5 }}>Tipo de trabajo</label>
                <select value={newItem.format} onChange={e=>setNewItem({...newItem,format:e.target.value})}
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 13px", fontSize:14, fontFamily:"inherit", outline:"none", color: newItem.format?"#0A0A0A":"#9CA3AF" }}>
                  <option value="">Seleccionar</option>
                  {pf.formats.map(f=><option key={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:5 }}>Cliente / Industria</label>
                <input value={newItem.client} onChange={e=>setNewItem({...newItem,client:e.target.value})} placeholder="E-commerce de moda (anonimizado)"
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 13px", fontSize:14, fontFamily:"inherit", outline:"none" }} />
              </div>
              <div>
                <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:5 }}>Resultado medible</label>
                <input value={newItem.result} onChange={e=>setNewItem({...newItem,result:e.target.value})} placeholder="124k views · CTR 3.2%"
                  style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 13px", fontSize:14, fontFamily:"inherit", outline:"none" }} />
              </div>
            </div>
            <div>
              <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:5 }}>Enlace o archivo</label>
              <input value={newItem.link} onChange={e=>setNewItem({...newItem,link:e.target.value})} placeholder="https://tiktok.com/@tuusuario/video/... o enlace Loom"
                style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 13px", fontSize:14, fontFamily:"inherit", outline:"none" }} />
            </div>
            <div>
              <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:5 }}>Tags (separados por coma)</label>
              <input value={newItem.tags} onChange={e=>setNewItem({...newItem,tags:e.target.value})} placeholder="TikTok, UGC, Skincare, IA"
                style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 13px", fontSize:14, fontFamily:"inherit", outline:"none" }} />
            </div>

            {/* Upload zone */}
            <div style={{ border:"2px dashed #E5E7EB", borderRadius:10, padding:"24px", textAlign:"center", cursor:"pointer", transition:"all 0.15s", background:"#FAFAFA" }}
              onMouseEnter={e=>e.currentTarget.style.borderColor="#0A0A0A"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="#E5E7EB"}>
              <div style={{ fontSize:28, marginBottom:8 }}>📎</div>
              <div style={{ fontSize:14, fontWeight:600, color:"#374151", marginBottom:4 }}>Sube tu archivo o arrastra aquí</div>
              <div style={{ fontSize:12.5, color:"#9CA3AF" }}>{pf.uploadTypes.slice(0,3).join(" · ")} · Max 50MB</div>
            </div>

            <div style={{ display:"flex", gap:10 }}>
              <Btn onClick={()=>setAdding(false)} variant="ghost" full>Cancelar</Btn>
              <Btn onClick={addItem} disabled={!newItem.title} variant="dark" full>Agregar al portafolio</Btn>
            </div>
          </div>
        </Card>
      )}

      {/* GRID */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {items.map((item,i)=>(
          <div key={item.id} onClick={()=>setActiveItem(activeItem===item.id?null:item.id)}
            style={{ background:"#fff", border:`1.5px solid`, borderColor: activeItem===item.id?"#0A0A0A":"#E5E7EB", borderRadius:14, overflow:"hidden", cursor:"pointer", transition:"all 0.18s", boxShadow: activeItem===item.id?"0 8px 24px rgba(0,0,0,0.08)":"0 1px 4px rgba(0,0,0,0.04)", transform: activeItem===item.id?"translateY(-2px)":"none" }}>

            {/* Thumbnail */}
            <div style={{ height:110, background: i%3===0?"#F9FAFB":i%3===1?"#F0FDF4":"#EFF6FF", display:"flex", alignItems:"center", justifyContent:"center", fontSize:40, borderBottom:"1px solid #F0F0F0", position:"relative" }}>
              {item.thumbnail}
              {pf.type==="video" && (
                <div style={{ position:"absolute", bottom:8, right:8, background:"rgba(0,0,0,0.6)", color:"#fff", fontSize:11, fontWeight:700, padding:"3px 8px", borderRadius:5 }}>▶ Video</div>
              )}
            </div>

            <div style={{ padding:"14px 16px" }}>
              <div style={{ fontSize:13.5, fontWeight:700, marginBottom:5, color:"#0A0A0A", lineHeight:1.4 }}>{item.title}</div>
              <div style={{ fontSize:12.5, color:"#9CA3AF", marginBottom:8 }}>{item.client}</div>

              {item.result && (
                <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:6, padding:"5px 10px", fontSize:12, color:"#15803D", fontWeight:600, marginBottom:10 }}>
                  📈 {item.result}
                </div>
              )}

              <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                {(Array.isArray(item.tags)?item.tags:[]).slice(0,3).map(t=>(
                  <span key={t} style={{ background:"#F4F4F5", color:"#52525B", padding:"2px 8px", borderRadius:4, fontSize:11, fontWeight:500 }}>{t}</span>
                ))}
              </div>
            </div>

            {activeItem===item.id && (
              <div style={{ padding:"0 16px 16px", borderTop:"1px solid #F9FAFB" }}>
                <Btn variant="dark" full small>Ver trabajo completo →</Btn>
              </div>
            )}
          </div>
        ))}

        {/* Add placeholder */}
        <div onClick={()=>setAdding(true)}
          style={{ border:"2px dashed #E5E7EB", borderRadius:14, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, cursor:"pointer", padding:"32px 16px", transition:"all 0.15s", minHeight:200 }}
          onMouseEnter={e=>e.currentTarget.style.borderColor="#0A0A0A"}
          onMouseLeave={e=>e.currentTarget.style.borderColor="#E5E7EB"}>
          <div style={{ fontSize:28 }}>+</div>
          <div style={{ fontSize:13.5, fontWeight:650, color:"#9CA3AF" }}>Agregar trabajo</div>
          <div style={{ fontSize:12, color:"#C4C4C4", textAlign:"center" }}>Los perfiles con 3+ trabajos reciben 5x más contactos</div>
        </div>
      </div>

      {items.length < 3 && (
        <div style={{ marginTop:16, background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:10, padding:"12px 16px", display:"flex", gap:10, alignItems:"center" }}>
          <span style={{ fontSize:16 }}>⚠</span>
          <span style={{ fontSize:13.5, color:"#92400E" }}>Tienes {items.length} trabajo{items.length!==1?"s":""} en tu portafolio. <strong>Recomendamos mínimo 3</strong> para aumentar tu tasa de contacto significativamente.</span>
        </div>
      )}
      {items.length >= 3 && (
        <div style={{ marginTop:16, background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:10, padding:"12px 16px", display:"flex", gap:10, alignItems:"center" }}>
          <span style={{ fontSize:16 }}>✓</span>
          <span style={{ fontSize:13.5, color:"#15803D" }}>Buen portafolio. Los perfiles con {items.length}+ trabajos tienen una tasa de conversión {items.length>=5?"8x":"5x"} mayor.</span>
        </div>
      )}
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView]       = useState("register");
  const [expertType, setExpertType] = useState("ugc");

  const VIEWS = [
    { id:"register",  label:"Registro rápido" },
    { id:"portfolio", label:"Portafolio" },
  ];

  return (
    <div style={{ fontFamily:"'Inter', system-ui, sans-serif", background:"#FAFAFA", color:"#0A0A0A", minHeight:"100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes slideUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#FAFAFA} ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:2px}
      `}</style>

      <nav style={{ position:"sticky", top:0, zIndex:50, background:"rgba(250,250,250,0.94)", backdropFilter:"blur(16px)", borderBottom:"1px solid #F0F0F0", padding:"0 32px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:27, height:27, background:"#0A0A0A", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:13, fontWeight:800 }}>N</span>
            </div>
            <span style={{ fontWeight:700, fontSize:15, letterSpacing:"-0.3px" }}>NexusAI</span>
          </div>
          <div style={{ display:"flex", background:"#F4F4F5", borderRadius:8, padding:3, gap:2 }}>
            {VIEWS.map(v=>(
              <button key={v.id} onClick={()=>setView(v.id)} style={{ background:view===v.id?"#fff":"transparent", border:view===v.id?"1px solid #E5E7EB":"1px solid transparent", borderRadius:6, padding:"4px 14px", fontSize:12.5, fontWeight:view===v.id?650:500, cursor:"pointer", fontFamily:"inherit", color:view===v.id?"#0A0A0A":"#888", boxShadow:view===v.id?"0 1px 3px rgba(0,0,0,0.07)":"none", transition:"all 0.15s" }}>{v.label}</button>
            ))}
          </div>
          {view==="portfolio" && (
            <div style={{ display:"flex", gap:6 }}>
              {EXPERT_TYPES.map(t=>(
                <button key={t.id} onClick={()=>setExpertType(t.id)} style={{ background:expertType===t.id?"#0A0A0A":"transparent", color:expertType===t.id?"#fff":"#888", border:"1px solid", borderColor:expertType===t.id?"#0A0A0A":"#E5E7EB", padding:"4px 12px", borderRadius:6, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>{t.icon} {t.label.split("/")[0].trim()}</button>
              ))}
            </div>
          )}
        </div>
      </nav>

      <div key={view+expertType} style={{ animation:"fadeIn 0.25s ease" }}>
        {view==="register"  && <FastRegister onComplete={()=>setView("portfolio")} />}
        {view==="portfolio" && <PortfolioSection expertType={expertType} />}
      </div>
    </div>
  );
}
