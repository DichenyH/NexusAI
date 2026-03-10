import { useState } from "react";

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const TIERS = {
  spark: { label:"Spark", color:"#16A34A", bg:"#F0FDF4", border:"#BBF7D0" },
  pro:   { label:"Pro",   color:"#2563EB", bg:"#EFF6FF", border:"#BFDBFE" },
  elite: { label:"Elite", color:"#9333EA", bg:"#FAF5FF", border:"#E9D5FF" },
};

// ─── GUIDE DATA ───────────────────────────────────────────────────────────────
const GUIDE_SECTIONS = [
  {
    id: "headline",
    title: "Tu titular",
    icon: "✍",
    why: "Es lo primero que lee una empresa. Tienes 2 segundos para convencerla de seguir leyendo. Un titular genérico = perfil ignorado.",
    formula: "Verbo de impacto + qué haces + resultado medible + tiempo",
    good: [
      { text: "Reduzco el tiempo de onboarding de clientes un 60% usando IA en 4 semanas", why: "Específico, tiene número, tiene tiempo" },
      { text: "Automatizo pipelines de ventas B2B con IA. Mis clientes cierran 40% más deals en 90 días", why: "Resultado concreto, audiencia clara" },
      { text: "Creo sistemas de contenido UGC con IA para TikTok. 30 videos/semana en lugar de 3", why: "Antes/después, muy visual" },
    ],
    bad: [
      { text: "Experto en inteligencia artificial", why: "No dice nada. Todo el mundo se llama así" },
      { text: "Ayudo a empresas a implementar IA", why: "Demasiado vago. ¿Qué resultado? ¿En cuánto tiempo?" },
      { text: "Consultor de IA con 5 años de experiencia", why: "Los años no importan. Los resultados sí" },
    ],
    tip: "Escribe 5 versiones distintas y quédate con la más específica. Si puedes reemplazar tu nombre por el de cualquier otra persona, no es suficientemente buena.",
  },
  {
    id: "bio",
    title: "Tu bio",
    icon: "📝",
    why: "La bio convierte. Una empresa que llega aquí ya está interesada — tu bio decide si te contacta o sale del perfil. Es tu carta de presentación más importante.",
    formula: "Párrafo 1: quién eres y qué haces. Párrafo 2: resultado más poderoso que has generado. Párrafo 3: cómo trabajas y qué pueden esperar.",
    good: [
      { text: "Llevo 3 años implementando sistemas de automatización con IA en empresas B2B de LATAM. Antes de ser consultora independiente, fui Ops Manager en una SaaS que escaló de $200k a $3M ARR usando exactamente las herramientas que ahora ofrezco como servicio.", why: "Contexto creíble, números reales, trayectoria lógica" },
      { text: "Mi proyecto más reciente: reduje el tiempo de respuesta al cliente de 4 horas a 8 minutos con un agente de IA entrenado con datos propios de la empresa.", why: "Resultado específico, impresionante, verificable" },
    ],
    bad: [
      { text: "Soy apasionado por la inteligencia artificial y me dedico a ayudar a empresas a crecer con tecnología de punta.", why: "Lenguaje de LinkedIn 2015. No dice nada concreto" },
      { text: "Tengo experiencia en múltiples herramientas de IA y siempre entrego proyectos de calidad.", why: "'Calidad' no significa nada sin evidencia" },
    ],
    tip: "Escribe en primera persona, en tono conversacional. Imagina que le estás explicando tu trabajo a alguien en un café. Nada de jerga corporativa.",
  },
  {
    id: "cases",
    title: "Casos de éxito",
    icon: "📈",
    why: "Los casos de éxito son tu prueba social más poderosa. Una empresa no te contrata porque dices ser bueno — te contrata porque puede ver que ya lo demostraste con alguien similar a ellos.",
    formula: "Contexto (empresa/industria) + Problema específico + Lo que hiciste + Resultado medible",
    good: [
      { text: "E-commerce de moda (50 empleados) · Problema: 3 videos UGC por semana, proceso manual y caro · Solución: sistema de producción con IA (Runway + CapCut AI + GPT) · Resultado: 25 videos/semana, costo reducido 70%", why: "Industria, tamaño, antes/después, porcentaje" },
      { text: "SaaS B2B · Pipeline de ventas sin sistema de priorización · Implementé lead scoring con HubSpot + GPT · Tasa de cierre: 11% → 29% en 6 semanas", why: "Número de antes y después, herramientas, tiempo" },
    ],
    bad: [
      { text: "Ayudé a una empresa a mejorar sus ventas con IA y los resultados fueron excelentes", why: "¿Cuánto mejoró? ¿Qué empresa? ¿Qué herramientas? Sin datos = sin credibilidad" },
      { text: "Implementé un chatbot para una tienda online y el cliente quedó muy satisfecho", why: "La satisfacción subjetiva no convence. Los números sí" },
    ],
    tip: "Si no tienes casos reales todavía (Spark), describe un proyecto personal o académico con el mismo formato. La honestidad sobre el contexto es mejor que inventar.",
  },
  {
    id: "packages",
    title: "Paquetes de servicio",
    icon: "📦",
    why: "Los paquetes estructurados convierten 3x más que las tarifas por hora. Una empresa no quiere pensar cuántas horas necesita — quiere saber exactamente qué recibe y cuánto paga.",
    formula: "Nombre claro + Precio fijo + Lista de entregables específicos + Duración estimada",
    good: [
      { text: "Diagnóstico de automatización · $400 · 1 semana · Incluye: auditoría de 3 procesos, mapa de automatizaciones posibles, roadmap priorizado, documento de 15 páginas, 1 sesión de presentación", why: "Precio fijo, lista concreta, el cliente sabe exactamente qué recibe" },
      { text: "Sistema de lead scoring · $2,400 · 4 semanas · Incluye: configuración en HubSpot, modelo GPT entrenado, 3 flujos automatizados, capacitación del equipo, soporte 30 días", why: "Entregables específicos, tiempo, soporte post-entrega" },
    ],
    bad: [
      { text: "Consultoría de IA · $100/hr · Trabajo en lo que necesites", why: "Sin estructura = empresa no sabe qué pagar ni qué esperar" },
      { text: "Paquete básico · $500 · Te ayudo con tu proyecto de IA", why: "'Te ayudo' no es un entregable. ¿Qué recibe exactamente?" },
    ],
    tip: "Cada entregable debe ser tan específico que puedas mostrarlo o enviarlo. 'Asesoría' no es un entregable. 'Documento de 10 páginas con plan de implementación' sí.",
  },
  {
    id: "photo",
    title: "Foto y presencia",
    icon: "📸",
    why: "Los perfiles con foto profesional convierten 7x más que los sin foto. Una empresa está a punto de depositar dinero en escrow — necesita ver a quién le confía su proyecto.",
    formula: "Fondo neutro + ropa profesional + expresión amigable y confiada + buena iluminación",
    good: [
      { text: "Foto con fondo liso, buena luz natural, mirando a la cámara, sonrisa natural", why: "Transmite confianza y profesionalismo" },
      { text: "Foto en entorno de trabajo (escritorio limpio, laptop visible)", why: "Contextualiza tu trabajo sin ser distractora" },
    ],
    bad: [
      { text: "Foto de perfil de WhatsApp recortada", why: "Se nota. Transmite falta de seriedad con tu marca personal" },
      { text: "Foto grupal donde no se distingue quién eres", why: "Confuso y poco profesional" },
      { text: "Sin foto", why: "Descarta automáticamente el perfil en la mayoría de empresas" },
    ],
    tip: "No necesitas fotógrafo. Un buen teléfono, luz natural de ventana y fondo blanco o gris es suficiente. Dedica 20 minutos a esto — el ROI es enorme.",
  },
  {
    id: "rates",
    title: "Precios y tarifas",
    icon: "💰",
    why: "Cobrar muy barato en NexusAI daña tu posicionamiento y el de la plataforma. Las empresas asocian precio bajo con calidad baja. Proteger tu precio es proteger tu marca.",
    formula: "Tier Spark: $30–$60/hr · Tier Pro: $60–$120/hr · Tier Elite: $100–$200+/hr",
    good: [
      { text: "Paquete Exploración $299 · Paquete Implementación $1,800 · Paquete Transformación $4,500", why: "Progresión lógica, ancla de precio efectiva, opciones claras" },
      { text: "Precio diferenciado: $60/hr LATAM · $120/hr USA/Europa", why: "Maximiza ingresos según poder adquisitivo sin perder clientes locales" },
    ],
    bad: [
      { text: "Paquete completo de IA $150 (todo incluido)", why: "Precio de Fiverr en plataforma premium. Baja toda la percepción de calidad" },
      { text: "$200/hr sin paquetes definidos", why: "Sin estructura los clientes no pueden comparar ni decidir fácil" },
    ],
    tip: "Si tienes dudas entre cobrar X o X+30%, cobra X+30%. Los clientes que negocian por precio no son los clientes que quieres en NexusAI.",
  },
];

const CHECKLIST = [
  { id:"c1",  section:"Titular",          text:"Tiene verbo de impacto + resultado medible + tiempo",          points:15 },
  { id:"c2",  section:"Titular",          text:"No usa palabras como 'apasionado', 'experto' o 'ayudo'",       points:10 },
  { id:"c3",  section:"Bio",              text:"Menciona al menos un resultado con número concreto",            points:15 },
  { id:"c4",  section:"Bio",              text:"Está escrita en primera persona, tono conversacional",          points:5  },
  { id:"c5",  section:"Casos",            text:"Tiene mínimo 1 caso con formato: contexto + problema + resultado", points:20 },
  { id:"c6",  section:"Casos",            text:"Los resultados tienen porcentajes o números específicos",       points:10 },
  { id:"c7",  section:"Paquetes",         text:"Los paquetes tienen entregables específicos, no genéricos",     points:10 },
  { id:"c8",  section:"Paquetes",         text:"Los precios están dentro del rango de su tier",                points:5  },
  { id:"c9",  section:"Foto",             text:"Foto profesional con fondo neutro y buena iluminación",        points:5  },
  { id:"c10", section:"Certificaciones",  text:"Al menos 1 certificación externa verificable",                 points:5  },
];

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

// ─── SCORE RING ───────────────────────────────────────────────────────────────
function ScoreRing({ score, size=80 }) {
  const r = (size/2) - 8;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#15803D" : score >= 60 ? "#D97706" : "#EF4444";
  const label = score >= 80 ? "Excelente" : score >= 60 ? "Bueno" : "Necesita mejoras";

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#F0F0F0" strokeWidth={7} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 0.8s ease" }} />
        <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
          style={{ fontSize:size*0.22, fontWeight:800, fill:color, transform:"rotate(90deg)", transformOrigin:`${size/2}px ${size/2}px`, fontFamily:"inherit" }}>
          {score}
        </text>
      </svg>
      <span style={{ fontSize:12, fontWeight:700, color }}>{label}</span>
    </div>
  );
}

// ─── GUIDE CARD ───────────────────────────────────────────────────────────────
function GuideCard({ section, expanded, onToggle }) {
  return (
    <Card style={{ overflow:"hidden", transition:"all 0.2s" }}>
      {/* Header */}
      <div onClick={onToggle} style={{ padding:"18px 22px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", background: expanded?"#FAFAFA":"#fff", borderBottom: expanded?"1px solid #F0F0F0":"none", transition:"background 0.15s" }}>
        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <div style={{ width:38, height:38, borderRadius:10, background:"#F4F4F5", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{section.icon}</div>
          <div>
            <div style={{ fontSize:15, fontWeight:700, color:"#0A0A0A" }}>{section.title}</div>
            <div style={{ fontSize:12.5, color:"#9CA3AF", marginTop:1 }}>{section.why.slice(0,65)}...</div>
          </div>
        </div>
        <div style={{ fontSize:18, color:"#9CA3AF", transform: expanded?"rotate(180deg)":"none", transition:"transform 0.2s" }}>⌄</div>
      </div>

      {/* Body */}
      {expanded && (
        <div style={{ padding:"22px", animation:"fadeIn 0.2s ease" }}>
          {/* Why */}
          <div style={{ background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:10, padding:"12px 16px", marginBottom:20 }}>
            <div style={{ fontSize:11.5, fontWeight:700, color:"#92400E", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:5 }}>¿Por qué importa?</div>
            <p style={{ fontSize:13.5, color:"#374151", lineHeight:1.65 }}>{section.why}</p>
          </div>

          {/* Formula */}
          <div style={{ background:"#EFF6FF", border:"1px solid #BFDBFE", borderRadius:10, padding:"12px 16px", marginBottom:20 }}>
            <div style={{ fontSize:11.5, fontWeight:700, color:"#1D4ED8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:5 }}>La fórmula</div>
            <p style={{ fontSize:13.5, color:"#1E40AF", fontWeight:600, lineHeight:1.6 }}>{section.formula}</p>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
            {/* Good examples */}
            <div>
              <div style={{ fontSize:12.5, fontWeight:700, color:"#15803D", marginBottom:10, display:"flex", gap:6, alignItems:"center" }}>
                <span style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:5, padding:"1px 7px", fontSize:11 }}>✓ HACER</span>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {section.good.map((ex,i)=>(
                  <div key={i} style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:9, padding:"12px 14px" }}>
                    <p style={{ fontSize:13, color:"#166534", lineHeight:1.55, marginBottom:6, fontStyle:"italic" }}>"{ex.text}"</p>
                    <div style={{ fontSize:11.5, color:"#15803D", fontWeight:600 }}>↳ {ex.why}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bad examples */}
            <div>
              <div style={{ fontSize:12.5, fontWeight:700, color:"#B91C1C", marginBottom:10, display:"flex", gap:6, alignItems:"center" }}>
                <span style={{ background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:5, padding:"1px 7px", fontSize:11 }}>✕ EVITAR</span>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {section.bad.map((ex,i)=>(
                  <div key={i} style={{ background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:9, padding:"12px 14px" }}>
                    <p style={{ fontSize:13, color:"#991B1B", lineHeight:1.55, marginBottom:6, fontStyle:"italic", textDecoration:"line-through", textDecorationColor:"#FCA5A5" }}>"{ex.text}"</p>
                    <div style={{ fontSize:11.5, color:"#B91C1C", fontWeight:600 }}>↳ {ex.why}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tip */}
          <div style={{ display:"flex", gap:10, background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:9, padding:"12px 14px" }}>
            <span style={{ fontSize:16, flexShrink:0 }}>💡</span>
            <p style={{ fontSize:13.5, color:"#374151", lineHeight:1.65 }}><strong>Pro tip: </strong>{section.tip}</p>
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── LIVE PREVIEW ─────────────────────────────────────────────────────────────
function LivePreview({ headline, bio, tier }) {
  const t = TIERS[tier] || TIERS.pro;
  const headlineScore = !headline ? 0 : headline.length < 20 ? 20 : headline.match(/\d+/) ? 85 : headline.length > 40 ? 55 : 35;
  const bioScore = !bio ? 0 : bio.match(/\d+/) ? 80 : bio.length > 100 ? 55 : 25;

  return (
    <Card style={{ padding:24 }}>
      <SLabel style={{ marginBottom:14 }}>Vista previa de tu perfil</SLabel>

      {/* Avatar + name mock */}
      <div style={{ display:"flex", gap:14, marginBottom:18 }}>
        <div style={{ width:52, height:52, borderRadius:13, background: t.bg, border:`2px solid ${t.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:800, color:t.color, flexShrink:0 }}>
          {tier==="spark"?"SP":tier==="pro"?"PR":"EL"}
        </div>
        <div>
          <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4 }}>
            <span style={{ fontSize:16, fontWeight:700 }}>Tu nombre</span>
            <TierBadge tier={tier||"pro"} />
          </div>
          {headline ? (
            <p style={{ fontSize:13.5, color:"#374151", lineHeight:1.55, maxWidth:320 }}>{headline}</p>
          ) : (
            <div style={{ height:14, background:"#F0F0F0", borderRadius:4, width:"80%", marginBottom:4 }} />
          )}
        </div>
      </div>

      {/* Headline quality */}
      <div style={{ marginBottom:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
          <span style={{ fontSize:12.5, fontWeight:650, color:"#374151" }}>Calidad del titular</span>
          <span style={{ fontSize:12, fontWeight:700, color: headlineScore>=70?"#15803D":headlineScore>=40?"#D97706":"#EF4444" }}>
            {headlineScore>=70?"Fuerte 💪":headlineScore>=40?"Mejorable ⚠":"Débil ✕"}
          </span>
        </div>
        <div style={{ height:5, background:"#F0F0F0", borderRadius:3, overflow:"hidden" }}>
          <div style={{ width:`${headlineScore}%`, height:"100%", background: headlineScore>=70?"#15803D":headlineScore>=40?"#D97706":"#EF4444", borderRadius:3, transition:"width 0.5s ease" }} />
        </div>
        {!headline && <p style={{ fontSize:12, color:"#9CA3AF", marginTop:4 }}>Escribe tu titular arriba para ver el análisis</p>}
        {headline && headlineScore < 70 && <p style={{ fontSize:12, color:"#D97706", marginTop:4 }}>💡 Agrega un número o resultado medible para mejorar el score</p>}
        {headline && headlineScore >= 70 && <p style={{ fontSize:12, color:"#15803D", marginTop:4 }}>✓ Tu titular tiene resultados específicos. Las empresas se quedan a leer más.</p>}
      </div>

      {/* Bio quality */}
      <div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
          <span style={{ fontSize:12.5, fontWeight:650, color:"#374151" }}>Calidad de la bio</span>
          <span style={{ fontSize:12, fontWeight:700, color: bioScore>=70?"#15803D":bioScore>=40?"#D97706":"#EF4444" }}>
            {bioScore>=70?"Fuerte 💪":bioScore>=40?"Mejorable ⚠":bio?"Débil ✕":"Vacía"}
          </span>
        </div>
        <div style={{ height:5, background:"#F0F0F0", borderRadius:3, overflow:"hidden" }}>
          <div style={{ width:`${bioScore}%`, height:"100%", background: bioScore>=70?"#15803D":bioScore>=40?"#D97706":"#EF4444", borderRadius:3, transition:"width 0.5s ease" }} />
        </div>
        {!bio && <p style={{ fontSize:12, color:"#9CA3AF", marginTop:4 }}>Escribe tu bio abajo para ver el análisis</p>}
        {bio && bioScore < 70 && <p style={{ fontSize:12, color:"#D97706", marginTop:4 }}>💡 Incluye al menos un resultado con número concreto</p>}
        {bio && bioScore >= 70 && <p style={{ fontSize:12, color:"#15803D", marginTop:4 }}>✓ Tu bio tiene evidencia concreta. Genera confianza.</p>}
      </div>
    </Card>
  );
}

// ─── CHECKLIST ────────────────────────────────────────────────────────────────
function ProfileChecklist() {
  const [checked, setChecked] = useState({});
  const toggle = (id) => setChecked(p=>({...p,[id]:!p[id]}));
  const total = CHECKLIST.reduce((a,c)=>a+c.points,0);
  const earned = CHECKLIST.filter(c=>checked[c.id]).reduce((a,c)=>a+c.points,0);
  const score = Math.round((earned/total)*100);
  const sections = [...new Set(CHECKLIST.map(c=>c.section))];

  return (
    <Card style={{ padding:24 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <SLabel>Checklist de perfil</SLabel>
          <div style={{ fontSize:13.5, color:"#555" }}>Marca lo que ya tienes listo</div>
        </div>
        <ScoreRing score={score} size={72} />
      </div>

      {sections.map(sec=>(
        <div key={sec} style={{ marginBottom:18 }}>
          <div style={{ fontSize:12, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:8, paddingBottom:6, borderBottom:"1px solid #F9FAFB" }}>{sec}</div>
          {CHECKLIST.filter(c=>c.section===sec).map(c=>(
            <div key={c.id} onClick={()=>toggle(c.id)}
              style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"9px 0", cursor:"pointer", borderBottom:"1px solid #FAFAFA" }}>
              <div style={{ width:20, height:20, borderRadius:5, border:`1.5px solid`, borderColor: checked[c.id]?"#15803D":"#D1D5DB", background: checked[c.id]?"#15803D":"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:1, transition:"all 0.15s" }}>
                {checked[c.id] && <span style={{ color:"#fff", fontSize:12, fontWeight:900 }}>✓</span>}
              </div>
              <div style={{ flex:1 }}>
                <span style={{ fontSize:13.5, color: checked[c.id]?"#9CA3AF":"#374151", textDecoration: checked[c.id]?"line-through":"none", lineHeight:1.5 }}>{c.text}</span>
              </div>
              <span style={{ fontSize:11.5, fontWeight:700, color: checked[c.id]?"#15803D":"#9CA3AF", flexShrink:0 }}>+{c.points}pts</span>
            </div>
          ))}
        </div>
      ))}

      {score >= 80 && (
        <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:10, padding:"12px 14px", marginTop:10, display:"flex", gap:10 }}>
          <span style={{ fontSize:18 }}>🎉</span>
          <div style={{ fontSize:13.5, color:"#15803D", fontWeight:600 }}>Perfil listo para revisión. Perfiles con +80pts se aprueban 3x más rápido.</div>
        </div>
      )}
      {score < 80 && score > 0 && (
        <div style={{ background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:10, padding:"12px 14px", marginTop:10 }}>
          <span style={{ fontSize:13.5, color:"#92400E" }}>Completa más secciones para aumentar tu score. Necesitas mínimo 80pts para aprobación rápida.</span>
        </div>
      )}
    </Card>
  );
}

// ─── WORDS TO AVOID ───────────────────────────────────────────────────────────
function WordsToAvoid() {
  const BAD_WORDS = [
    { word:"apasionado/a",    reason:"Todos lo son. No diferencia. Reemplaza por un resultado." },
    { word:"experto/a",       reason:"Autollamarse experto no convence. Los resultados sí." },
    { word:"ayudo a",         reason:"Demasiado vago. ¿A hacer qué? ¿Con qué resultado?" },
    { word:"soluciones",      reason:"Palabrería corporativa. Sé específico." },
    { word:"innovador/a",     reason:"Cliché absoluto. Muéstralo con evidencia." },
    { word:"dinámico/a",      reason:"No dice nada relevante para el cliente." },
    { word:"calidad",         reason:"Sin métricas es una promesa vacía." },
    { word:"proactivo/a",     reason:"Adjetivo de CV anticuado. Elimínalo." },
    { word:"múltiples",       reason:"Cuantifica. ¿Cuántos? ¿Cuáles exactamente?" },
    { word:"experiencia en",  reason:"Comienza directo con el resultado, no con la experiencia." },
  ];

  return (
    <Card style={{ padding:24 }}>
      <SLabel style={{ marginBottom:14 }}>Palabras que destruyen tu perfil</SLabel>
      <p style={{ fontSize:13.5, color:"#555", marginBottom:18, lineHeight:1.6 }}>
        Estas palabras aparecen en el 90% de perfiles mediocres. Si las usas, tu perfil se confunde con todos los demás.
      </p>
      <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
        {BAD_WORDS.map((w,i)=>(
          <div key={w.word} style={{ display:"flex", gap:12, padding:"11px 0", borderBottom: i<BAD_WORDS.length-1?"1px solid #F9FAFB":"none", alignItems:"flex-start" }}>
            <span style={{ background:"#FEF2F2", color:"#B91C1C", border:"1px solid #FECACA", padding:"2px 8px", borderRadius:5, fontSize:12, fontWeight:700, flexShrink:0, marginTop:1 }}>✕</span>
            <div style={{ flex:1 }}>
              <span style={{ fontSize:14, fontWeight:700, color:"#B91C1C", textDecoration:"line-through" }}>"{w.word}"</span>
              <span style={{ fontSize:13.5, color:"#555", marginLeft:10 }}>{w.reason}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ─── MINI EDITOR ─────────────────────────────────────────────────────────────
function MiniEditor() {
  const [tier, setTier]         = useState("pro");
  const [headline, setHeadline] = useState("");
  const [bio, setBio]           = useState("");

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <Card style={{ padding:24 }}>
        <SLabel style={{ marginBottom:14 }}>Practica aquí antes de llenar tu perfil real</SLabel>
        <p style={{ fontSize:13.5, color:"#555", marginBottom:20, lineHeight:1.6 }}>
          Escribe tu titular y bio abajo. El sistema analiza en tiempo real qué tan fuerte es tu mensaje.
        </p>

        <div style={{ marginBottom:16 }}>
          <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>Tier</label>
          <div style={{ display:"flex", gap:8 }}>
            {Object.entries(TIERS).map(([key])=>(
              <div key={key} onClick={()=>setTier(key)}
                style={{ border:`1.5px solid`, borderColor: tier===key?TIERS[key].color:"#E5E7EB", borderRadius:8, padding:"7px 16px", cursor:"pointer", background: tier===key?TIERS[key].bg:"#fff", transition:"all 0.15s" }}>
                <TierBadge tier={key} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>
            Tu titular
            <span style={{ fontSize:11.5, fontWeight:400, color:"#9CA3AF", marginLeft:6 }}>verbo + qué haces + resultado medible + tiempo</span>
          </label>
          <input value={headline} onChange={e=>setHeadline(e.target.value)}
            placeholder="Ej: Reduzco el tiempo de respuesta al cliente un 70% con agentes de IA en 3 semanas"
            style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
          <div style={{ fontSize:12, color:"#9CA3AF", marginTop:4, textAlign:"right" }}>{headline.length} caracteres</div>
        </div>

        <div>
          <label style={{ fontSize:12.5, fontWeight:650, color:"#444", display:"block", marginBottom:6 }}>
            Tu bio
            <span style={{ fontSize:11.5, fontWeight:400, color:"#9CA3AF", marginLeft:6 }}>quién eres + resultado más poderoso + cómo trabajas</span>
          </label>
          <textarea value={bio} onChange={e=>setBio(e.target.value)} rows={5}
            placeholder="Escribe tu bio aquí. Recuerda: primera persona, resultado concreto con número, sin jerga corporativa..."
            style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:14, fontFamily:"inherit", resize:"none", outline:"none", lineHeight:1.6, color:"#0A0A0A" }} />
        </div>
      </Card>
      <LivePreview headline={headline} bio={bio} tier={tier} />
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function ProfileGuide() {
  const [activeSection, setActiveSection] = useState(null);
  const [activeTab, setActiveTab]         = useState("guia");

  const tabs = [
    { id:"guia",      label:"📖 Guía por sección" },
    { id:"practica",  label:"✍ Practica aquí" },
    { id:"checklist", label:"✓ Checklist" },
    { id:"evitar",    label:"✕ Palabras a evitar" },
  ];

  return (
    <div style={{ fontFamily:"'Inter', system-ui, sans-serif", background:"#FAFAFA", color:"#0A0A0A", minHeight:"100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        @keyframes slideUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#FAFAFA} ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:50, background:"rgba(250,250,250,0.94)", backdropFilter:"blur(16px)", borderBottom:"1px solid #F0F0F0", padding:"0 32px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:27, height:27, background:"#0A0A0A", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:13, fontWeight:800 }}>N</span>
            </div>
            <span style={{ fontWeight:700, fontSize:15, letterSpacing:"-0.3px" }}>NexusAI</span>
          </div>
          <span style={{ color:"#D1D5DB" }}>·</span>
          <span style={{ fontSize:14, fontWeight:650, color:"#374151" }}>Guía de perfil profesional</span>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:7, padding:"5px 12px", fontSize:12.5, color:"#15803D", fontWeight:650 }}>
            📖 Obligatorio antes de publicar
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ maxWidth:820, margin:"0 auto", padding:"48px 32px 0" }}>
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"#fff", border:"1px solid #E5E7EB", borderRadius:20, padding:"5px 16px 5px 10px", marginBottom:20, boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
            <span style={{ background:"#FEF3C7", color:"#92400E", fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:10 }}>PASO PREVIO</span>
            <span style={{ fontSize:12.5, color:"#555", fontWeight:500 }}>Antes de llenar tu perfil real</span>
          </div>
          <h1 style={{ fontSize:38, fontWeight:700, letterSpacing:"-1.5px", marginBottom:14, lineHeight:1.1 }}>
            Cómo crear un perfil<br/>que realmente convierte
          </h1>
          <p style={{ fontSize:16, color:"#666", lineHeight:1.75, maxWidth:520, margin:"0 auto 24px" }}>
            Los perfiles que siguen esta guía reciben <strong>4x más contactos</strong> que los que no. Tómate 15 minutos. Vale la pena.
          </p>
          <div style={{ display:"flex", gap:16, justifyContent:"center", flexWrap:"wrap" }}>
            {[["⏱ 15 min","Para completar la guía"],["📈 4x","Más contactos con buen perfil"],["✓ 80pts","Score mínimo para aprobación rápida"]].map(([v,l])=>(
              <div key={l} style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:10, padding:"10px 18px", textAlign:"center" }}>
                <div style={{ fontSize:15, fontWeight:800, letterSpacing:"-0.5px" }}>{v}</div>
                <div style={{ fontSize:11.5, color:"#9CA3AF", marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* TABS */}
        <div style={{ display:"flex", gap:6, marginBottom:28, background:"#F4F4F5", borderRadius:10, padding:4 }}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setActiveTab(t.id)}
              style={{ flex:1, background: activeTab===t.id?"#fff":"transparent", border: activeTab===t.id?"1px solid #E5E7EB":"1px solid transparent", borderRadius:8, padding:"9px 12px", fontSize:13, fontWeight: activeTab===t.id?650:500, cursor:"pointer", fontFamily:"inherit", color: activeTab===t.id?"#0A0A0A":"#888", boxShadow: activeTab===t.id?"0 1px 4px rgba(0,0,0,0.07)":"none", transition:"all 0.15s", whiteSpace:"nowrap" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* CONTENT */}
        <div key={activeTab} style={{ animation:"fadeIn 0.25s ease", paddingBottom:64 }}>

          {/* GUÍA */}
          {activeTab==="guia" && (
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:10, padding:"12px 16px", marginBottom:6, display:"flex", gap:10, alignItems:"center" }}>
                <span style={{ fontSize:16 }}>👆</span>
                <span style={{ fontSize:13.5, color:"#555" }}>Haz click en cada sección para ver la guía completa con ejemplos buenos, malos y la fórmula exacta.</span>
              </div>
              {GUIDE_SECTIONS.map(sec=>(
                <GuideCard key={sec.id} section={sec} expanded={activeSection===sec.id} onToggle={()=>setActiveSection(activeSection===sec.id?null:sec.id)} />
              ))}
            </div>
          )}

          {/* PRÁCTICA */}
          {activeTab==="practica" && <MiniEditor />}

          {/* CHECKLIST */}
          {activeTab==="checklist" && <ProfileChecklist />}

          {/* EVITAR */}
          {activeTab==="evitar" && (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <WordsToAvoid />

              {/* Reframes */}
              <Card style={{ padding:24 }}>
                <SLabel style={{ marginBottom:14 }}>Cómo reemplazar frases débiles</SLabel>
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {[
                    ["Soy apasionado por la IA","Mis clientes reducen costos operativos un 40% en promedio"],
                    ["Ayudo a empresas con automatización","Automatizo el proceso de X para que tu equipo deje de hacerlo manualmente"],
                    ["Tengo experiencia en múltiples herramientas","Domino Make.com, GPT API y HubSpot — las 3 herramientas que más impacto generan en ventas B2B"],
                    ["Siempre entrego proyectos de calidad","97% de mis proyectos terminan en tiempo y sin revisiones mayores"],
                    ["Soy experto en marketing con IA","En mi último proyecto, reduje el costo por lead un 52% usando segmentación predictiva"],
                  ].map(([bad,good],i)=>(
                    <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 28px 1fr", gap:8, alignItems:"center" }}>
                      <div style={{ background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:8, padding:"10px 13px", fontSize:13, color:"#991B1B", textDecoration:"line-through", lineHeight:1.5 }}>"{bad}"</div>
                      <div style={{ textAlign:"center", fontSize:16, color:"#9CA3AF" }}>→</div>
                      <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:8, padding:"10px 13px", fontSize:13, color:"#166534", fontWeight:500, lineHeight:1.5 }}>"{good}"</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
