import { useState, useEffect, useRef } from "react";

// ─── TOKENS ──────────────────────────────────────────────────────────────────
const TIERS = {
  spark: { label:"Spark", color:"#16A34A", bg:"#F0FDF4", border:"#BBF7D0" },
  pro:   { label:"Pro",   color:"#2563EB", bg:"#EFF6FF", border:"#BFDBFE" },
  elite: { label:"Elite", color:"#9333EA", bg:"#FAF5FF", border:"#E9D5FF" },
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const NOTIFICATIONS_DATA = {
  company: [
    { id:"n1", type:"approval",  title:"Hito listo para revisar",       body:"Valentina Ríos entregó 'Lead scoring con IA'. Tienes 72h para aprobar.",  time:"Hace 2h",   read:false, urgent:true,  project:"Pipeline de ventas" },
    { id:"n2", type:"message",   title:"Nuevo mensaje",                  body:"Valentina Ríos: 'Te muestro el avance del viernes...'",                   time:"Hace 3h",   read:false, urgent:false, project:"Pipeline de ventas" },
    { id:"n3", type:"reminder",  title:"⏱ Vence en 24 horas",           body:"El hito 'Integración email automation' vence mañana a las 5pm.",          time:"Hace 5h",   read:false, urgent:true,  project:"Pipeline de ventas" },
    { id:"n4", type:"payment",   title:"Pago liberado",                  body:"$400 liberados a Valentina Ríos por 'Auditoría del CRM'.",                time:"Hace 1d",   read:true,  urgent:false, project:"Pipeline de ventas" },
    { id:"n5", type:"match",     title:"Match listo",                    body:"Encontramos al experto ideal para tu proyecto de UGC TikTok.",            time:"Hace 2d",   read:true,  urgent:false, project:"UGC TikTok" },
    { id:"n6", type:"reminder",  title:"⚠ Hito sin aprobar — 48h",      body:"Llevas 48h sin revisar el lote 2 de videos. Se liberará automáticamente en 24h.", time:"Hace 6h", read:false, urgent:true, project:"UGC TikTok" },
  ],
  expert: [
    { id:"e1", type:"payment",   title:"💰 Pago liberado",               body:"$400 liberados en tu cuenta por 'Auditoría del CRM'.",                   time:"Hace 1d",   read:false, urgent:false, project:"Pipeline de ventas" },
    { id:"e2", type:"reminder",  title:"⏱ Entrega en 48 horas",         body:"El hito 'Lead scoring con IA' vence en 2 días. ¿Todo en orden?",          time:"Hace 4h",   read:false, urgent:true,  project:"Pipeline de ventas" },
    { id:"e3", type:"message",   title:"Nuevo mensaje del cliente",      body:"TechCorp: 'Perfecto, ya lo revisé y aprobé...'",                          time:"Hace 5h",   read:true,  urgent:false, project:"Pipeline de ventas" },
    { id:"e4", type:"approval",  title:"✓ Hito aprobado",               body:"TechCorp aprobó 'Auditoría del CRM'. $400 en camino.",                    time:"Hace 1d",   read:true,  urgent:false, project:"Pipeline de ventas" },
    { id:"e5", type:"newproject",title:"🎯 Nueva oportunidad",           body:"Hay un proyecto Pro de automatización de marketing que encaja con tu perfil.", time:"Hace 8h", read:false, urgent:false, project:null },
  ],
};

const ADMIN_PROJECTS = [
  { id:"ap1", title:"Automatización de pipeline de ventas", company:"TechCorp LATAM",   expert:"Valentina Ríos",  tier:"elite", status:"active",   total:3200, days:12, progress:35, risk:"medium", lastActivity:"Hace 2h"  },
  { id:"ap2", title:"Videos UGC para TikTok",              company:"ModaStore",         expert:"Camilo Restrepo", tier:"spark", status:"review",   total:280,  days:3,  progress:70, risk:"low",    lastActivity:"Hace 6h"  },
  { id:"ap3", title:"Sistema de email automation",          company:"Fintech SA",        expert:"Felipe Torres",   tier:"pro",   status:"at_risk",  total:1200, days:1,  progress:20, risk:"high",   lastActivity:"Hace 3d"  },
  { id:"ap4", title:"Chatbot de atención al cliente",       company:"RetailCo",          expert:"Daniela Cruz",    tier:"elite", status:"disputed", total:4800, days:0,  progress:55, risk:"high",   lastActivity:"Hace 1d"  },
  { id:"ap5", title:"Contenido para redes sociales",        company:"AgenciaXYZ",        expert:"Sara Jiménez",    tier:"pro",   status:"active",   total:900,  days:18, progress:15, risk:"low",    lastActivity:"Hace 1h"  },
  { id:"ap6", title:"Lead scoring con IA",                  company:"SaaS Startup",      expert:"Andrés Mora",     tier:"pro",   status:"active",   total:2100, days:9,  progress:48, risk:"low",    lastActivity:"Hace 30m" },
];

const PENDING_EXPERTS = [
  { id:"pe1", name:"Juan Pérez",    role:"AI Video & UGC",        tier:"spark", certs:["Platzi"],                  applied:"Hace 2d", score:72, linkedin:"linkedin.com/in/juanp" },
  { id:"pe2", name:"María López",   role:"AI Marketing Automation",tier:"pro",  certs:["Google AI","Coderhouse"], applied:"Hace 3d", score:88, linkedin:"linkedin.com/in/marial" },
  { id:"pe3", name:"Carlos Ruiz",   role:"AI Sales Systems",       tier:"elite",certs:["DeepLearning.AI","Platzi"],applied:"Hace 1d", score:94, linkedin:"linkedin.com/in/carlosr" },
];

const DISPUTES = [
  { id:"d1", project:"Chatbot de atención al cliente", company:"RetailCo", expert:"Daniela Cruz", amount:1200, reason:"El chatbot no responde correctamente en más del 40% de casos de prueba.", opened:"Hace 1d", tier:"elite" },
];

const METRICS = {
  gmv:        { value:"$48,200", change:"+22%", label:"GMV este mes" },
  projects:   { value:"34",      change:"+8",   label:"Proyectos activos" },
  experts:    { value:"340",     change:"+12",  label:"Expertos activos" },
  success:    { value:"97%",     change:"+1%",  label:"Tasa de éxito" },
  disputes:   { value:"2",       change:"-1",   label:"Disputas abiertas" },
  revenue:    { value:"$7,230",  change:"+19%", label:"Revenue (comisiones)" },
};

const RISK_COLORS = { low:"#15803D", medium:"#D97706", high:"#B91C1C" };
const RISK_BG     = { low:"#F0FDF4", medium:"#FFFBEB", high:"#FEF2F2" };
const RISK_LABEL  = { low:"Normal",  medium:"En riesgo", high:"Crítico" };

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function TierBadge({ tier }) {
  const t = TIERS[tier];
  return <span style={{ background:t.bg, color:t.color, border:`1px solid ${t.border}`, padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700 }}>{t.label}</span>;
}

function Btn({ children, onClick, variant="dark", small=false, full=false, disabled=false }) {
  const base = { border:"none", borderRadius:7, fontWeight:650, cursor:disabled?"not-allowed":"pointer", fontFamily:"inherit", transition:"all 0.15s", opacity:disabled?0.4:1, width:full?"100%":"auto", display:"inline-flex", alignItems:"center", gap:5 };
  const size = small ? { padding:"6px 13px", fontSize:12 } : { padding:"9px 18px", fontSize:13.5 };
  const styles = {
    dark:    { background:"#0A0A0A", color:"#fff" },
    outline: { background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB" },
    green:   { background:"#15803D", color:"#fff" },
    red:     { background:"#B91C1C", color:"#fff" },
    ghost:   { background:"#F4F4F5", color:"#374151", border:"1px solid transparent" },
    yellow:  { background:"#D97706", color:"#fff" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...size, ...styles[variant] }}>{children}</button>;
}

function Card({ children, style={} }) {
  return <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:14, ...style }}>{children}</div>;
}

function SLabel({ children, style={} }) {
  return <div style={{ fontSize:11, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", ...style }}>{children}</div>;
}

function Avatar({ initials, size=34 }) {
  return <div style={{ width:size, height:size, borderRadius:size*0.27, background:"#F4F4F5", border:"1px solid #E5E7EB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.3, fontWeight:700, color:"#374151", flexShrink:0 }}>{initials}</div>;
}

// ─── NOTIFICATION BELL ───────────────────────────────────────────────────────
function NotificationBell({ notifications, onOpen }) {
  const unread = notifications.filter(n=>!n.read).length;
  const [pulse, setPulse] = useState(false);

  useEffect(()=>{
    if (unread > 0) { setPulse(true); setTimeout(()=>setPulse(false), 600); }
  }, [unread]);

  return (
    <button onClick={onOpen} style={{ position:"relative", background:"#F4F4F5", border:"1px solid #E5E7EB", borderRadius:8, width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", transition:"all 0.15s" }}>
      <span style={{ fontSize:16 }}>🔔</span>
      {unread > 0 && (
        <span style={{ position:"absolute", top:-4, right:-4, background:"#EF4444", color:"#fff", borderRadius:10, minWidth:18, height:18, fontSize:10, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", padding:"0 4px", border:"2px solid #FAFAFA", animation: pulse?"scale 0.3s ease":"none" }}>
          {unread}
        </span>
      )}
    </button>
  );
}

// ─── NOTIFICATION PANEL ──────────────────────────────────────────────────────
function NotificationPanel({ notifications, onClose, onMarkRead, role }) {
  const icons = { approval:"📋", message:"💬", reminder:"⏱", payment:"💰", match:"🎯", newproject:"🎯", dispute:"⚠" };
  const urgent = notifications.filter(n=>n.urgent && !n.read);
  const rest   = notifications.filter(n=>!n.urgent || n.read);

  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:90 }} />
      <div style={{ position:"absolute", top:50, right:0, width:380, background:"#fff", border:"1px solid #E5E7EB", borderRadius:16, boxShadow:"0 16px 48px rgba(0,0,0,0.12)", zIndex:100, overflow:"hidden", animation:"slideDown 0.2s ease" }}>
        <div style={{ padding:"16px 18px 12px", borderBottom:"1px solid #F0F0F0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ fontSize:15, fontWeight:700, letterSpacing:"-0.3px" }}>Notificaciones</div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={()=>onMarkRead("all")} style={{ background:"none", border:"none", fontSize:12, color:"#9CA3AF", cursor:"pointer", fontFamily:"inherit", fontWeight:600 }}>Marcar todo leído</button>
            <button onClick={onClose} style={{ background:"#F4F4F5", border:"none", width:26, height:26, borderRadius:6, cursor:"pointer", fontSize:13, color:"#666" }}>✕</button>
          </div>
        </div>

        <div style={{ maxHeight:480, overflowY:"auto" }}>
          {urgent.length > 0 && (
            <div>
              <div style={{ padding:"10px 18px 6px", background:"#FFF8F8" }}>
                <SLabel style={{ color:"#EF4444" }}>Requieren tu atención</SLabel>
              </div>
              {urgent.map(n=>(
                <div key={n.id} onClick={()=>onMarkRead(n.id)}
                  style={{ padding:"13px 18px", background:"#FFFBFB", borderBottom:"1px solid #FEE2E2", cursor:"pointer", transition:"background 0.15s" }}>
                  <div style={{ display:"flex", gap:10 }}>
                    <span style={{ fontSize:18, flexShrink:0 }}>{icons[n.type]}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                        <span style={{ fontSize:13.5, fontWeight:650, color:"#0A0A0A" }}>{n.title}</span>
                        <span style={{ fontSize:11, color:"#9CA3AF", whiteSpace:"nowrap", marginLeft:8 }}>{n.time}</span>
                      </div>
                      <div style={{ fontSize:12.5, color:"#555", lineHeight:1.5 }}>{n.body}</div>
                      {n.project && <div style={{ fontSize:11.5, color:"#9CA3AF", marginTop:4, fontWeight:600 }}>📁 {n.project}</div>}
                    </div>
                    <div style={{ width:7, height:7, borderRadius:"50%", background:"#EF4444", flexShrink:0, marginTop:4 }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {rest.length > 0 && (
            <div>
              {urgent.length > 0 && <div style={{ padding:"10px 18px 6px" }}><SLabel>Anteriores</SLabel></div>}
              {rest.map(n=>(
                <div key={n.id} onClick={()=>onMarkRead(n.id)}
                  style={{ padding:"13px 18px", background: n.read?"#fff":"#FAFEFF", borderBottom:"1px solid #F5F5F5", cursor:"pointer", transition:"background 0.15s" }}>
                  <div style={{ display:"flex", gap:10 }}>
                    <span style={{ fontSize:18, flexShrink:0 }}>{icons[n.type]}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                        <span style={{ fontSize:13.5, fontWeight: n.read?500:650, color: n.read?"#555":"#0A0A0A" }}>{n.title}</span>
                        <span style={{ fontSize:11, color:"#9CA3AF", whiteSpace:"nowrap", marginLeft:8 }}>{n.time}</span>
                      </div>
                      <div style={{ fontSize:12.5, color:"#777", lineHeight:1.5 }}>{n.body}</div>
                      {n.project && <div style={{ fontSize:11.5, color:"#9CA3AF", marginTop:4, fontWeight:600 }}>📁 {n.project}</div>}
                    </div>
                    {!n.read && <div style={{ width:7, height:7, borderRadius:"50%", background:"#2563EB", flexShrink:0, marginTop:4 }} />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding:"12px 18px", borderTop:"1px solid #F0F0F0", background:"#FAFAFA" }}>
          <div style={{ fontSize:12, color:"#9CA3AF", textAlign:"center" }}>
            📧 También recibes recordatorios por email 72h, 24h y el día de vencimiento
          </div>
        </div>
      </div>
    </>
  );
}

// ─── ADMIN OVERVIEW ──────────────────────────────────────────────────────────
function AdminOverview({ onSection }) {
  const atRisk     = ADMIN_PROJECTS.filter(p=>p.risk==="high");
  const disputed   = ADMIN_PROJECTS.filter(p=>p.status==="disputed");
  const pendingExp = PENDING_EXPERTS.length;

  return (
    <div style={{ padding:"28px 28px" }}>
      {/* Metric cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:12, marginBottom:28 }}>
        {Object.entries(METRICS).map(([k,m])=>(
          <Card key={k} style={{ padding:"18px 16px" }}>
            <div style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.8px", marginBottom:2 }}>{m.value}</div>
            <div style={{ fontSize:11.5, color:"#9CA3AF", marginBottom:6 }}>{m.label}</div>
            <div style={{ fontSize:11.5, fontWeight:700, color: m.change.startsWith("-")&&k!=="disputes"?"#B91C1C": m.change.startsWith("+")?"#15803D":"#9CA3AF" }}>{m.change} vs mes anterior</div>
          </Card>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* Critical alerts */}
        <Card style={{ padding:20 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <SLabel>Alertas críticas</SLabel>
            {(atRisk.length + disputed.length) > 0 && (
              <span style={{ background:"#FEF2F2", color:"#B91C1C", border:"1px solid #FECACA", padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700 }}>{atRisk.length + disputed.length} activas</span>
            )}
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {disputed.map(p=>(
              <div key={p.id} onClick={()=>onSection("disputes")} style={{ display:"flex", gap:12, padding:"12px 14px", background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:10, cursor:"pointer" }}>
                <span style={{ fontSize:20 }}>⚠</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:650, color:"#B91C1C" }}>Disputa abierta</div>
                  <div style={{ fontSize:12, color:"#555", marginTop:1 }}>{p.title} · {p.company}</div>
                </div>
                <span style={{ fontSize:12, color:"#B91C1C", fontWeight:600, alignSelf:"center" }}>Resolver →</span>
              </div>
            ))}
            {atRisk.filter(p=>p.status!=="disputed").map(p=>(
              <div key={p.id} style={{ display:"flex", gap:12, padding:"12px 14px", background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:10, cursor:"pointer" }}>
                <span style={{ fontSize:20 }}>🔥</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:650, color:"#92400E" }}>Sin actividad — {p.lastActivity}</div>
                  <div style={{ fontSize:12, color:"#555", marginTop:1 }}>{p.title} · {p.expert}</div>
                </div>
                <span style={{ fontSize:12, color:"#D97706", fontWeight:600, alignSelf:"center" }}>Ver →</span>
              </div>
            ))}
            {pendingExp > 0 && (
              <div onClick={()=>onSection("experts")} style={{ display:"flex", gap:12, padding:"12px 14px", background:"#EFF6FF", border:"1px solid #BFDBFE", borderRadius:10, cursor:"pointer" }}>
                <span style={{ fontSize:20 }}>👤</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:650, color:"#1D4ED8" }}>{pendingExp} expertos por aprobar</div>
                  <div style={{ fontSize:12, color:"#555", marginTop:1 }}>Aplicaciones pendientes de revisión</div>
                </div>
                <span style={{ fontSize:12, color:"#2563EB", fontWeight:600, alignSelf:"center" }}>Revisar →</span>
              </div>
            )}
          </div>
        </Card>

        {/* Recent activity */}
        <Card style={{ padding:20 }}>
          <SLabel style={{ marginBottom:16 }}>Actividad reciente</SLabel>
          <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
            {[
              ["💰","$400 liberados","TechCorp → Valentina Ríos","Hace 1h"],
              ["✓","Hito aprobado","Auditoría CRM · Pipeline de ventas","Hace 2h"],
              ["👤","Nueva aplicación","Carlos Ruiz · Elite · AI Sales","Hace 3h"],
              ["🎯","Match realizado","ModaStore ↔ Sara Jiménez","Hace 5h"],
              ["📋","Proyecto creado","RetailCo · Chatbot atención","Hace 8h"],
              ["💰","$800 liberados","SaaS Startup → Andrés Mora","Hace 1d"],
            ].map(([icon,title,sub,time],i)=>(
              <div key={i} style={{ display:"flex", gap:10, padding:"10px 0", borderBottom: i<5?"1px solid #F9FAFB":"none" }}>
                <span style={{ fontSize:16, flexShrink:0, marginTop:1 }}>{icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"#111" }}>{title}</div>
                  <div style={{ fontSize:12, color:"#9CA3AF", marginTop:1 }}>{sub}</div>
                </div>
                <div style={{ fontSize:11.5, color:"#C4C4C4", whiteSpace:"nowrap", alignSelf:"center" }}>{time}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── ADMIN PROJECTS ───────────────────────────────────────────────────────────
function AdminProjects() {
  const [filter, setFilter] = useState("todos");
  const filtered = filter==="todos" ? ADMIN_PROJECTS : ADMIN_PROJECTS.filter(p=>p.risk===filter||p.status===filter);

  const statusStyles = {
    active:   { label:"Activo",      color:"#15803D", bg:"#F0FDF4", border:"#BBF7D0" },
    review:   { label:"En revisión", color:"#9333EA", bg:"#FAF5FF", border:"#E9D5FF" },
    at_risk:  { label:"En riesgo",   color:"#D97706", bg:"#FFFBEB", border:"#FDE68A" },
    disputed: { label:"Disputa",     color:"#B91C1C", bg:"#FEF2F2", border:"#FECACA" },
  };

  return (
    <div style={{ padding:"24px 28px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px" }}>Todos los proyectos</h2>
          <p style={{ fontSize:13.5, color:"#9CA3AF", marginTop:3 }}>{ADMIN_PROJECTS.length} proyectos activos en la plataforma</p>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          {[["todos","Todos"],["high","Críticos"],["disputed","Disputas"],["review","En revisión"]].map(([v,l])=>(
            <button key={v} onClick={()=>setFilter(v)} style={{ background: filter===v?"#0A0A0A":"transparent", color: filter===v?"#fff":"#888", border:"1px solid", borderColor: filter===v?"#0A0A0A":"#E5E7EB", padding:"7px 14px", borderRadius:7, fontSize:12.5, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>{l}</button>
          ))}
        </div>
      </div>

      <Card>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ borderBottom:"1px solid #F0F0F0" }}>
              {["Proyecto","Empresa / Experto","Tier","Estado","Total","Progreso","Riesgo","Última actividad"].map(h=>(
                <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:11.5, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.04em", textTransform:"uppercase", whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p,i)=>{
              const s = statusStyles[p.status] || statusStyles.active;
              return (
                <tr key={p.id} style={{ borderBottom: i<filtered.length-1?"1px solid #F9FAFB":"none", transition:"background 0.15s", cursor:"pointer" }}
                  onMouseEnter={e=>e.currentTarget.style.background="#FAFAFA"}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={{ padding:"14px 16px" }}>
                    <div style={{ fontSize:13.5, fontWeight:600, color:"#111", maxWidth:200 }}>{p.title}</div>
                  </td>
                  <td style={{ padding:"14px 16px" }}>
                    <div style={{ fontSize:13, color:"#374151", fontWeight:500 }}>{p.company}</div>
                    <div style={{ fontSize:12, color:"#9CA3AF" }}>↳ {p.expert}</div>
                  </td>
                  <td style={{ padding:"14px 16px" }}><TierBadge tier={p.tier} /></td>
                  <td style={{ padding:"14px 16px" }}>
                    <span style={{ background:s.bg, color:s.color, border:`1px solid ${s.border}`, padding:"3px 9px", borderRadius:5, fontSize:11.5, fontWeight:600 }}>{s.label}</span>
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13.5, fontWeight:700 }}>${p.total}</td>
                  <td style={{ padding:"14px 16px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ width:72, height:5, background:"#F0F0F0", borderRadius:3, overflow:"hidden" }}>
                        <div style={{ width:`${p.progress}%`, height:"100%", background:"#0A0A0A", borderRadius:3 }} />
                      </div>
                      <span style={{ fontSize:12, color:"#9CA3AF" }}>{p.progress}%</span>
                    </div>
                  </td>
                  <td style={{ padding:"14px 16px" }}>
                    <span style={{ background:RISK_BG[p.risk], color:RISK_COLORS[p.risk], padding:"3px 9px", borderRadius:5, fontSize:11.5, fontWeight:600, border:`1px solid` }}>{RISK_LABEL[p.risk]}</span>
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:12.5, color:"#9CA3AF" }}>{p.lastActivity}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── ADMIN DISPUTES ───────────────────────────────────────────────────────────
function AdminDisputes() {
  const [selected, setSelected] = useState(DISPUTES[0]);
  const [resolved, setResolved] = useState(false);

  return (
    <div style={{ padding:"24px 28px" }}>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px" }}>Resolución de disputas</h2>
        <p style={{ fontSize:13.5, color:"#9CA3AF", marginTop:3 }}>Dinero congelado hasta resolución. Tiempo máximo: 48h.</p>
      </div>

      {resolved ? (
        <Card style={{ padding:48, textAlign:"center" }}>
          <div style={{ fontSize:40, marginBottom:16 }}>✅</div>
          <h3 style={{ fontSize:20, fontWeight:700, marginBottom:8 }}>Disputa resuelta</h3>
          <p style={{ fontSize:14, color:"#9CA3AF" }}>El pago fue liberado según la decisión. Ambas partes fueron notificadas.</p>
          <button onClick={()=>setResolved(false)} style={{ marginTop:20, background:"#0A0A0A", color:"#fff", border:"none", padding:"10px 24px", borderRadius:8, fontSize:14, fontWeight:650, cursor:"pointer", fontFamily:"inherit" }}>Ver otras disputas</button>
        </Card>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"320px 1fr", gap:20 }}>
          {/* List */}
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {DISPUTES.map(d=>(
              <Card key={d.id} style={{ padding:16, cursor:"pointer", border: selected?.id===d.id?"1.5px solid #B91C1C":"1px solid #E5E7EB", background: selected?.id===d.id?"#FFF8F8":"#fff" }} onClick={()=>setSelected(d)}>
                <div style={{ display:"flex", gap:8, marginBottom:8 }}>
                  <span style={{ fontSize:16 }}>⚠</span>
                  <TierBadge tier={d.tier} />
                </div>
                <div style={{ fontSize:13.5, fontWeight:650, color:"#111", marginBottom:4 }}>{d.project}</div>
                <div style={{ fontSize:12, color:"#9CA3AF" }}>{d.company} ↔ {d.expert}</div>
                <div style={{ fontSize:12, color:"#B91C1C", marginTop:6, fontWeight:600 }}>💰 ${d.amount} en disputa · {d.opened}</div>
              </Card>
            ))}
            {DISPUTES.length === 0 && (
              <Card style={{ padding:32, textAlign:"center" }}>
                <div style={{ fontSize:28, marginBottom:8 }}>🎉</div>
                <div style={{ fontSize:13.5, color:"#9CA3AF" }}>Sin disputas activas</div>
              </Card>
            )}
          </div>

          {/* Detail */}
          {selected && (
            <Card style={{ padding:24 }}>
              <div style={{ marginBottom:20, paddingBottom:16, borderBottom:"1px solid #F0F0F0" }}>
                <div style={{ display:"flex", gap:8, marginBottom:10 }}>
                  <TierBadge tier={selected.tier} />
                  <span style={{ background:"#FEF2F2", color:"#B91C1C", border:"1px solid #FECACA", padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700 }}>Disputa abierta</span>
                </div>
                <h3 style={{ fontSize:18, fontWeight:700, letterSpacing:"-0.5px", marginBottom:8 }}>{selected.project}</h3>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
                  {[["Empresa",selected.company],["Experto",selected.expert],["Monto en disputa","$"+selected.amount]].map(([l,v])=>(
                    <div key={l} style={{ background:"#F9FAFB", borderRadius:8, padding:"10px 12px" }}>
                      <div style={{ fontSize:11, color:"#9CA3AF", marginBottom:2, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>{l}</div>
                      <div style={{ fontSize:13.5, fontWeight:650 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom:20 }}>
                <SLabel style={{ marginBottom:10 }}>Motivo reportado</SLabel>
                <div style={{ background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:10, padding:"14px 16px", fontSize:13.5, color:"#374151", lineHeight:1.6 }}>
                  "{selected.reason}"
                </div>
              </div>

              <div style={{ marginBottom:24 }}>
                <SLabel style={{ marginBottom:10 }}>Decisión del mediador</SLabel>
                <textarea rows={3} placeholder="Escribe tu decisión y justificación clara para ambas partes..." style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"11px 14px", fontSize:13.5, fontFamily:"inherit", resize:"none", outline:"none", lineHeight:1.6 }} />
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
                <Btn variant="green" full onClick={()=>setResolved(true)}>✓ Liberar al experto</Btn>
                <Btn variant="ghost" full onClick={()=>setResolved(true)}>↩ Devolver a empresa</Btn>
                <Btn variant="yellow" full onClick={()=>setResolved(true)}>⚖ Pago parcial</Btn>
              </div>
              <p style={{ fontSize:12, color:"#9CA3AF", textAlign:"center", marginTop:10 }}>Ambas partes recibirán email con la decisión automáticamente.</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

// ─── ADMIN EXPERTS ────────────────────────────────────────────────────────────
function AdminExperts() {
  const [pending, setPending] = useState(PENDING_EXPERTS);
  const [action, setAction] = useState({});

  const handle = (id, act) => {
    setAction(prev=>({...prev,[id]:act}));
    setTimeout(()=> setPending(p=>p.filter(e=>e.id!==id)), 800);
  };

  return (
    <div style={{ padding:"24px 28px" }}>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px" }}>Aprobación de expertos</h2>
        <p style={{ fontSize:13.5, color:"#9CA3AF", marginTop:3 }}>Cada aplicante pasa por revisión manual antes de ser publicado.</p>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {pending.map(e=>(
          <Card key={e.id} style={{ padding:22, opacity: action[e.id]?0.4:1, transition:"opacity 0.3s" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:20, alignItems:"start" }}>
              <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                <Avatar initials={e.name.split(" ").map(n=>n[0]).join("")} size={44} />
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6 }}>
                    <span style={{ fontSize:15, fontWeight:700 }}>{e.name}</span>
                    <TierBadge tier={e.tier} />
                    <span style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", padding:"2px 8px", borderRadius:5, fontSize:11.5, fontWeight:600, color:"#374151" }}>Score: {e.score}/100</span>
                  </div>
                  <div style={{ fontSize:13.5, color:"#555", marginBottom:8 }}>{e.role}</div>
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:8 }}>
                    {e.certs.map(c=>(
                      <span key={c} style={{ background:"#EFF6FF", color:"#2563EB", border:"1px solid #DBEAFE", padding:"2px 9px", borderRadius:4, fontSize:11.5, fontWeight:600 }}>{c}</span>
                    ))}
                  </div>
                  <div style={{ display:"flex", gap:16 }}>
                    <span style={{ fontSize:12.5, color:"#9CA3AF" }}>🔗 {e.linkedin}</span>
                    <span style={{ fontSize:12.5, color:"#9CA3AF" }}>📅 Aplicó: {e.applied}</span>
                  </div>
                </div>
              </div>

              <div style={{ display:"flex", flexDirection:"column", gap:8, minWidth:160 }}>
                {/* Score bar */}
                <div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                    <span style={{ fontSize:11.5, color:"#9CA3AF" }}>Puntaje de aplicación</span>
                    <span style={{ fontSize:12, fontWeight:700, color: e.score>=90?"#15803D":e.score>=75?"#D97706":"#B91C1C" }}>{e.score}/100</span>
                  </div>
                  <div style={{ height:5, background:"#F0F0F0", borderRadius:3, overflow:"hidden" }}>
                    <div style={{ width:`${e.score}%`, height:"100%", background: e.score>=90?"#15803D":e.score>=75?"#D97706":"#EF4444", borderRadius:3 }} />
                  </div>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <Btn variant="green" small full onClick={()=>handle(e.id,"approved")}>✓ Aprobar</Btn>
                  <Btn variant="red" small full onClick={()=>handle(e.id,"rejected")}>✕ Rechazar</Btn>
                </div>
                <Btn variant="ghost" small full>Ver LinkedIn →</Btn>
              </div>
            </div>
          </Card>
        ))}

        {pending.length === 0 && (
          <Card style={{ padding:48, textAlign:"center" }}>
            <div style={{ fontSize:32, marginBottom:12 }}>✅</div>
            <div style={{ fontSize:15, fontWeight:650, marginBottom:4 }}>Todo al día</div>
            <div style={{ fontSize:13.5, color:"#9CA3AF" }}>No hay aplicaciones pendientes de revisión.</div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── NOTIFICATION SYSTEM DEMO ─────────────────────────────────────────────────
function NotificationDemo() {
  return (
    <div style={{ padding:"24px 28px" }}>
      <div style={{ marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px" }}>Sistema de recordatorios</h2>
        <p style={{ fontSize:13.5, color:"#9CA3AF", marginTop:3 }}>Automatizaciones que evitan que empresas y expertos se olviden de actuar.</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* Timeline */}
        <Card style={{ padding:22 }}>
          <SLabel style={{ marginBottom:16 }}>Flujo de recordatorios por hito</SLabel>
          {[
            { time:"Día 0",   icon:"📋", label:"Hito creado",           desc:"Empresa y experto reciben confirmación con los detalles del hito.", color:"#2563EB" },
            { time:"-72h",    icon:"⏱", label:"Recordatorio temprano",  desc:"El experto recibe: 'Tu entrega vence en 3 días. ¿Todo en orden?'", color:"#9333EA" },
            { time:"-24h",    icon:"🔔", label:"Alerta urgente",         desc:"Ambas partes son notificadas. Si no hay actividad, se marca como riesgo.", color:"#D97706" },
            { time:"Día D",   icon:"🚨", label:"Vencimiento",            desc:"Si no hay entrega, el proyecto pasa a estado 'En riesgo' y te alerta a ti.", color:"#EF4444" },
            { time:"+48h",    icon:"💰", label:"Auto-liberación",        desc:"Si la empresa no aprueba ni disputa en 48h, el pago se libera automático.", color:"#15803D" },
          ].map((s,i)=>(
            <div key={i} style={{ display:"flex", gap:14, paddingBottom: i<4?16:0, marginBottom: i<4?0:0, position:"relative" }}>
              {i<4 && <div style={{ position:"absolute", left:17, top:32, width:1, height:"100%", background:"#F0F0F0" }} />}
              <div style={{ width:34, height:34, borderRadius:8, background: s.color+"18", border:`1px solid ${s.color}33`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0, zIndex:1 }}>{s.icon}</div>
              <div>
                <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:3 }}>
                  <span style={{ fontSize:13.5, fontWeight:650 }}>{s.label}</span>
                  <span style={{ background:s.color+"18", color:s.color, padding:"1px 7px", borderRadius:4, fontSize:11, fontWeight:700 }}>{s.time}</span>
                </div>
                <div style={{ fontSize:13, color:"#666", lineHeight:1.5 }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </Card>

        {/* Channels */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card style={{ padding:22 }}>
            <SLabel style={{ marginBottom:14 }}>Canales de notificación</SLabel>
            {[
              ["🔔","En plataforma","Tiempo real · Al abrir el dashboard","Siempre activo"],
              ["📧","Email automático","Recordatorios 72h, 24h y vencimiento","Resend API"],
              ["📱","WhatsApp (futuro)","Para hitos críticos y disputas","Twilio"],
            ].map(([icon,title,desc,tech])=>(
              <div key={title} style={{ display:"flex", gap:12, padding:"12px 0", borderBottom:"1px solid #F9FAFB" }}>
                <span style={{ fontSize:20 }}>{icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13.5, fontWeight:650, marginBottom:2 }}>{title}</div>
                  <div style={{ fontSize:12.5, color:"#9CA3AF" }}>{desc}</div>
                </div>
                <span style={{ background:"#F0FDF4", color:"#15803D", border:"1px solid #BBF7D0", padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700, alignSelf:"center" }}>{tech}</span>
              </div>
            ))}
          </Card>

          <Card style={{ padding:22 }}>
            <SLabel style={{ marginBottom:14 }}>Detección automática de riesgo</SLabel>
            {[
              ["🔴","Sin actividad 3+ días","Alerta inmediata al admin"],
              ["🟡","Hito vence en 24h","Notificación doble a ambas partes"],
              ["🟠","Empresa no aprueba en 48h","Liberación automática activada"],
              ["🔵","Experto sin responder","Match alternativo sugerido"],
            ].map(([dot,trigger,action])=>(
              <div key={trigger} style={{ display:"flex", gap:10, padding:"10px 0", borderBottom:"1px solid #F9FAFB", alignItems:"center" }}>
                <span style={{ fontSize:14 }}>{dot}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600 }}>{trigger}</div>
                </div>
                <div style={{ fontSize:12, color:"#9CA3AF", textAlign:"right" }}>{action}</div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [role, setRole]         = useState("admin");
  const [section, setSection]   = useState("overview");
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS_DATA.company);

  useEffect(()=>{
    setNotifications(role==="company" ? NOTIFICATIONS_DATA.company : role==="expert" ? NOTIFICATIONS_DATA.expert : []);
    setShowNotif(false);
    setSection(role==="admin"?"overview":"projects");
  }, [role]);

  const markRead = (id) => {
    setNotifications(prev => id==="all" ? prev.map(n=>({...n,read:true})) : prev.map(n=>n.id===id?{...n,read:true}:n));
  };

  const unread = notifications.filter(n=>!n.read).length;

  const NAV_ADMIN   = [["overview","📊 Overview"],["projects","📁 Proyectos"],["disputes","⚖ Disputas"],["experts","👤 Expertos"],["notifications","🔔 Recordatorios"]];
  const NAV_COMPANY = [["projects","📁 Proyectos"],["notifications","🔔 Sistema"]];
  const NAV_EXPERT  = [["projects","📁 Proyectos"],["notifications","🔔 Sistema"]];
  const nav = role==="admin"?NAV_ADMIN:role==="company"?NAV_COMPANY:NAV_EXPERT;

  return (
    <div style={{ fontFamily:"'Inter', system-ui, sans-serif", background:"#FAFAFA", color:"#0A0A0A", minHeight:"100vh", display:"flex", flexDirection:"column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes slideDown { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#FAFAFA} ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:50, background:"rgba(250,250,250,0.94)", backdropFilter:"blur(16px)", borderBottom:"1px solid #F0F0F0", padding:"0 24px", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:20 }}>
          <div style={{ display:"flex", alignItems:"center", gap:7 }}>
            <div style={{ width:26, height:26, background:"#0A0A0A", borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:13, fontWeight:800 }}>N</span>
            </div>
            <span style={{ fontWeight:700, fontSize:14.5, letterSpacing:"-0.3px" }}>NexusAI</span>
          </div>

          {/* Role switcher */}
          <div style={{ display:"flex", background:"#F4F4F5", borderRadius:8, padding:3, gap:2 }}>
            {[["admin","Admin"],["company","Empresa"],["expert","Experto"]].map(([v,l])=>(
              <button key={v} onClick={()=>setRole(v)} style={{ background: role===v?"#fff":"transparent", border: role===v?"1px solid #E5E7EB":"1px solid transparent", borderRadius:6, padding:"4px 13px", fontSize:12, fontWeight: role===v?650:500, cursor:"pointer", fontFamily:"inherit", color: role===v?"#0A0A0A":"#888", boxShadow: role===v?"0 1px 3px rgba(0,0,0,0.07)":"none", transition:"all 0.15s" }}>{l}</button>
            ))}
          </div>

          {/* Section nav */}
          <div style={{ display:"flex", gap:2 }}>
            {nav.map(([v,l])=>(
              <button key={v} onClick={()=>setSection(v)} style={{ background: section===v?"#F0F0F0":"transparent", color: section===v?"#0A0A0A":"#888", border:"none", padding:"5px 12px", borderRadius:6, fontSize:12.5, fontWeight: section===v?650:500, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>{l}</button>
            ))}
          </div>
        </div>

        <div style={{ display:"flex", gap:10, alignItems:"center", position:"relative" }}>
          {role!=="admin" && (
            <div style={{ position:"relative" }}>
              <NotificationBell notifications={notifications} onOpen={()=>setShowNotif(v=>!v)} />
              {showNotif && <NotificationPanel notifications={notifications} onClose={()=>setShowNotif(false)} onMarkRead={markRead} role={role} />}
            </div>
          )}
          <div style={{ width:30, height:30, borderRadius:7, background:"#F4F4F5", border:"1px solid #E5E7EB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700 }}>
            {role==="admin"?"AD":role==="company"?"TC":"VR"}
          </div>
          <div>
            <div style={{ fontSize:12.5, fontWeight:650, lineHeight:1.2 }}>{role==="admin"?"Admin NexusAI":role==="company"?"TechCorp LATAM":"Valentina Ríos"}</div>
            <div style={{ fontSize:11, color:"#9CA3AF" }}>{role==="admin"?"Operador":role==="company"?"Empresa cliente":"Experto Elite"}</div>
          </div>
        </div>
      </nav>

      {/* CONTENT */}
      <div style={{ flex:1, overflowY:"auto", animation:"fadeIn 0.25s ease" }} key={role+section}>
        {role==="admin" && section==="overview"       && <AdminOverview onSection={setSection} />}
        {role==="admin" && section==="projects"       && <AdminProjects />}
        {role==="admin" && section==="disputes"       && <AdminDisputes />}
        {role==="admin" && section==="experts"        && <AdminExperts />}
        {role==="admin" && section==="notifications"  && <NotificationDemo />}
        {role!=="admin" && section==="notifications"  && <NotificationDemo />}
        {role!=="admin" && section==="projects"       && (
          <div style={{ padding:"48px 28px", textAlign:"center", color:"#9CA3AF" }}>
            <div style={{ fontSize:32, marginBottom:12 }}>📁</div>
            <div style={{ fontSize:15, fontWeight:650, color:"#374151", marginBottom:4 }}>Vista de proyectos</div>
            <div style={{ fontSize:13.5 }}>Ver archivo <strong>nexus-ai-dashboards.jsx</strong> para los dashboards completos de empresa y experto.</div>
          </div>
        )}
      </div>
    </div>
  );
}
