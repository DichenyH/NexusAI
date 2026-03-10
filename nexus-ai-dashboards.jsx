import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const TIERS = {
  spark: { label:"Spark", color:"#16A34A", bg:"#F0FDF4", border:"#BBF7D0" },
  pro:   { label:"Pro",   color:"#2563EB", bg:"#EFF6FF", border:"#BFDBFE" },
  elite: { label:"Elite", color:"#9333EA", bg:"#FAF5FF", border:"#E9D5FF" },
};

const STATUS = {
  pending:    { label:"Pendiente",    color:"#92400E", bg:"#FFFBEB", border:"#FDE68A" },
  active:     { label:"En progreso",  color:"#1D4ED8", bg:"#EFF6FF", border:"#BFDBFE" },
  review:     { label:"En revisión",  color:"#6D28D9", bg:"#FAF5FF", border:"#DDD6FE" },
  approved:   { label:"Aprobado",     color:"#15803D", bg:"#F0FDF4", border:"#BBF7D0" },
  disputed:   { label:"En disputa",   color:"#B91C1C", bg:"#FEF2F2", border:"#FECACA" },
  completed:  { label:"Completado",   color:"#374151", bg:"#F9FAFB", border:"#E5E7EB" },
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const COMPANY_PROJECTS = [
  {
    id:"p1", title:"Automatización de pipeline de ventas", tier:"elite",
    expert:{ name:"Valentina Ríos", avatar:"VR", role:"AI Sales Systems" },
    total:3200, escrow:3200, released:800, status:"active",
    daysLeft:12, progress:35,
    milestones:[
      { id:"m1", title:"Auditoría del CRM actual", amount:400, status:"approved",  dueDate:"15 Mar", deliverable:"Reporte de auditoría + recomendaciones" },
      { id:"m2", title:"Configuración de lead scoring con IA", amount:800, status:"review",   dueDate:"22 Mar", deliverable:"Sistema funcionando + documentación" },
      { id:"m3", title:"Integración con email automation", amount:1200, status:"active",   dueDate:"01 Abr", deliverable:"Flujos activos + pruebas" },
      { id:"m4", title:"Entrenamiento del equipo", amount:800, status:"pending",  dueDate:"10 Abr", deliverable:"Sesión grabada + manual de uso" },
    ],
    messages:[
      { from:"expert", text:"Terminé la auditoría. El CRM tiene 3 problemas principales que voy a resolver en el hito 2.", time:"Hoy 10:24" },
      { from:"company", text:"Perfecto, ya lo revisé y aprobé. Gracias por el detalle del reporte.", time:"Hoy 11:05" },
      { from:"expert", text:"Empecé con el lead scoring. Te muestro avance el viernes.", time:"Hoy 14:30" },
    ],
  },
  {
    id:"p2", title:"Videos UGC para TikTok — Lanzamiento de producto", tier:"spark",
    expert:{ name:"Camilo Restrepo", avatar:"CR", role:"AI Content & Video" },
    total:280, escrow:280, released:140, status:"review",
    daysLeft:3, progress:70,
    milestones:[
      { id:"m5", title:"10 videos cortos con IA (lote 1)", amount:140, status:"approved", dueDate:"08 Mar", deliverable:"10 videos .mp4 listos para subir" },
      { id:"m6", title:"10 videos cortos con IA (lote 2)", amount:140, status:"review",  dueDate:"12 Mar", deliverable:"10 videos .mp4 con variaciones" },
    ],
    messages:[
      { from:"expert", text:"Listo el segundo lote. Subí los archivos al Drive compartido.", time:"Ayer 18:45" },
      { from:"company", text:"Los estoy revisando, en un rato te confirmo.", time:"Hoy 09:10" },
    ],
  },
];

const EXPERT_PROJECTS = [
  {
    id:"ep1", title:"Automatización de pipeline de ventas",
    company:{ name:"TechCorp LATAM", avatar:"TC" }, tier:"elite",
    total:3200, pending:2400, earned:800, status:"active",
    daysLeft:12, progress:35,
    milestones:[
      { id:"em1", title:"Auditoría del CRM actual",              amount:400,  status:"approved", dueDate:"15 Mar" },
      { id:"em2", title:"Configuración de lead scoring con IA",  amount:800,  status:"review",   dueDate:"22 Mar" },
      { id:"em3", title:"Integración con email automation",      amount:1200, status:"active",   dueDate:"01 Abr" },
      { id:"em4", title:"Entrenamiento del equipo",              amount:800,  status:"pending",  dueDate:"10 Abr" },
    ],
  },
  {
    id:"ep2", title:"Sistema de contenido con IA para e-commerce",
    company:{ name:"ModaStore", avatar:"MS" }, tier:"pro",
    total:1800, pending:600, earned:1200, status:"active",
    daysLeft:7, progress:67,
    milestones:[
      { id:"em5", title:"Estrategia de contenido",  amount:400,  status:"approved", dueDate:"05 Mar" },
      { id:"em6", title:"Workflows GPT configurados",amount:800, status:"approved", dueDate:"10 Mar" },
      { id:"em7", title:"Capacitación del equipo",  amount:600,  status:"active",   dueDate:"16 Mar" },
    ],
  },
];

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function TierBadge({ tier }) {
  const t = TIERS[tier];
  return <span style={{ background:t.bg, color:t.color, border:`1px solid ${t.border}`, padding:"2px 9px", borderRadius:5, fontSize:11, fontWeight:700 }}>{t.label}</span>;
}

function StatusBadge({ status }) {
  const s = STATUS[status];
  return <span style={{ background:s.bg, color:s.color, border:`1px solid ${s.border}`, padding:"3px 10px", borderRadius:5, fontSize:11.5, fontWeight:600 }}>{s.label}</span>;
}

function Avatar({ initials, size=36, color="#0A0A0A" }) {
  return (
    <div style={{ width:size, height:size, borderRadius:size*0.25, background:"#F4F4F5", border:"1px solid #E5E7EB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.3, fontWeight:700, color, flexShrink:0 }}>
      {initials}
    </div>
  );
}

function Btn({ children, onClick, variant="dark", small=false, full=false, disabled=false }) {
  const base = { border:"none", borderRadius:7, fontWeight:650, cursor: disabled?"not-allowed":"pointer", fontFamily:"inherit", transition:"all 0.15s", opacity: disabled?0.4:1, width: full?"100%":"auto" };
  const size = small ? { padding:"7px 14px", fontSize:12.5 } : { padding:"9px 20px", fontSize:13.5 };
  const styles = {
    dark:    { background:"#0A0A0A", color:"#fff" },
    outline: { background:"transparent", color:"#0A0A0A", border:"1px solid #E5E7EB" },
    green:   { background:"#15803D", color:"#fff" },
    red:     { background:"#B91C1C", color:"#fff" },
    ghost:   { background:"#F4F4F5", color:"#374151" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...size, ...styles[variant] }}>{children}</button>;
}

function Card({ children, style={} }) {
  return <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:14, ...style }}>{children}</div>;
}

function SectionLabel({ children }) {
  return <div style={{ fontSize:11, fontWeight:700, color:"#9CA3AF", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10 }}>{children}</div>;
}

// ─── ESCROW BAR ───────────────────────────────────────────────────────────────
function EscrowBar({ total, released }) {
  const pct = Math.round((released/total)*100);
  const locked = total - released;
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
        <span style={{ fontSize:12.5, fontWeight:600, color:"#374151" }}>Escrow</span>
        <span style={{ fontSize:12, color:"#9CA3AF" }}>${released} liberados · ${locked} en custodia</span>
      </div>
      <div style={{ height:8, background:"#F3F4F6", borderRadius:4, overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:"linear-gradient(90deg, #15803D, #22C55E)", borderRadius:4, transition:"width 0.5s ease" }} />
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
        <span style={{ fontSize:11, color:"#22C55E", fontWeight:600 }}>{pct}% liberado</span>
        <span style={{ fontSize:11, color:"#9CA3AF" }}>Total: ${total}</span>
      </div>
    </div>
  );
}

// ─── MILESTONE ROW ────────────────────────────────────────────────────────────
function MilestoneRow({ m, isCompany, onApprove, onDispute }) {
  const [hov, setHov] = useState(false);
  const icons = { pending:"○", active:"◎", review:"◈", approved:"●", disputed:"⚠", completed:"✓" };
  const colors = { pending:"#D1D5DB", active:"#2563EB", review:"#9333EA", approved:"#22C55E", disputed:"#EF4444", completed:"#374151" };
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 0", borderBottom:"1px solid #F9FAFB", transition:"background 0.15s" }}>
      <span style={{ fontSize:16, color:colors[m.status], flexShrink:0 }}>{icons[m.status]}</span>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:13.5, fontWeight:600, color:"#111", marginBottom:2 }}>{m.title}</div>
        {m.deliverable && <div style={{ fontSize:12, color:"#9CA3AF" }}>Entregable: {m.deliverable}</div>}
        <div style={{ fontSize:12, color:"#9CA3AF", marginTop:1 }}>Vence: {m.dueDate}</div>
      </div>
      <div style={{ textAlign:"right", flexShrink:0 }}>
        <div style={{ fontSize:14, fontWeight:700, color:"#0A0A0A", marginBottom:4 }}>${m.amount}</div>
        <StatusBadge status={m.status} />
      </div>
      {isCompany && m.status==="review" && (
        <div style={{ display:"flex", gap:6, flexShrink:0 }}>
          <Btn onClick={()=>onApprove(m.id)} variant="green" small>✓ Aprobar</Btn>
          <Btn onClick={()=>onDispute(m.id)} variant="red" small>Disputar</Btn>
        </div>
      )}
      {!isCompany && m.status==="active" && (
        <Btn small variant="dark">Marcar entregado</Btn>
      )}
    </div>
  );
}

// ─── CHAT PANEL ──────────────────────────────────────────────────────────────
function ChatPanel({ messages, isCompany }) {
  const [msg, setMsg] = useState("");
  const [msgs, setMsgs] = useState(messages);
  const bottomRef = useRef(null);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs]);

  const send = () => {
    if (!msg.trim()) return;
    setMsgs([...msgs, { from: isCompany?"company":"expert", text:msg, time:"Ahora" }]);
    setMsg("");
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <div style={{ flex:1, overflowY:"auto", padding:"16px", display:"flex", flexDirection:"column", gap:10, minHeight:0 }}>
        {msgs.map((m,i)=>{
          const mine = (isCompany && m.from==="company") || (!isCompany && m.from==="expert");
          return (
            <div key={i} style={{ display:"flex", justifyContent: mine?"flex-end":"flex-start" }}>
              <div style={{ maxWidth:"75%", background: mine?"#0A0A0A":"#F4F4F5", color: mine?"#fff":"#111", borderRadius: mine?"14px 14px 4px 14px":"14px 14px 14px 4px", padding:"10px 14px", fontSize:13.5, lineHeight:1.5 }}>
                <div>{m.text}</div>
                <div style={{ fontSize:11, color: mine?"rgba(255,255,255,0.5)":"#9CA3AF", marginTop:4, textAlign:"right" }}>{m.time}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div style={{ padding:"12px 16px", borderTop:"1px solid #F0F0F0", display:"flex", gap:8 }}>
        <input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}
          placeholder="Escribe un mensaje..." style={{ flex:1, background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"9px 12px", fontSize:13.5, fontFamily:"inherit", outline:"none", color:"#0A0A0A" }} />
        <Btn onClick={send} variant="dark" small>Enviar</Btn>
      </div>
    </div>
  );
}

// ─── DISPUTE MODAL ────────────────────────────────────────────────────────────
function DisputeModal({ milestone, onClose }) {
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(6px)" }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:18, padding:36, maxWidth:460, width:"90%", boxShadow:"0 24px 60px rgba(0,0,0,0.15)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
          <h3 style={{ fontSize:20, fontWeight:700, letterSpacing:"-0.5px" }}>Abrir disputa</h3>
          <button onClick={onClose} style={{ background:"#F4F4F5", border:"none", width:28, height:28, borderRadius:6, cursor:"pointer", fontSize:14, color:"#666" }}>✕</button>
        </div>
        <div style={{ background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:10, padding:"12px 14px", marginBottom:18, fontSize:13.5, color:"#B91C1C" }}>
          ⚠ El dinero quedará congelado hasta que el equipo de NexusAI resuelva la disputa (máx. 48h).
        </div>
        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:6 }}>Motivo de la disputa</label>
          <select style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 12px", fontSize:14, fontFamily:"inherit", outline:"none", color:"#374151" }}>
            <option>El entregable no cumple lo acordado</option>
            <option>El trabajo está incompleto</option>
            <option>No coincide con las especificaciones</option>
            <option>Otro motivo</option>
          </select>
        </div>
        <div style={{ marginBottom:20 }}>
          <label style={{ fontSize:12.5, fontWeight:600, color:"#444", display:"block", marginBottom:6 }}>Descripción detallada</label>
          <textarea rows={4} placeholder="Explica con detalle qué no se entregó correctamente..." style={{ width:"100%", background:"#FAFAFA", border:"1px solid #E5E7EB", borderRadius:8, padding:"10px 12px", fontSize:14, fontFamily:"inherit", resize:"none", outline:"none", lineHeight:1.6 }} />
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn onClick={onClose} variant="outline" full>Cancelar</Btn>
          <Btn onClick={onClose} variant="red" full>Confirmar disputa</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── COMPANY DASHBOARD ───────────────────────────────────────────────────────
function CompanyDashboard() {
  const [activeProject, setActiveProject] = useState(COMPANY_PROJECTS[0]);
  const [activeTab, setActiveTab] = useState("hitos");
  const [projects, setProjects] = useState(COMPANY_PROJECTS);
  const [disputeM, setDisputeM] = useState(null);

  const handleApprove = (milestoneId) => {
    setProjects(prev => prev.map(p => ({
      ...p,
      milestones: p.milestones.map(m => m.id===milestoneId ? {...m, status:"approved"} : m),
      released: p.milestones.find(m=>m.id===milestoneId) ? p.released + p.milestones.find(m=>m.id===milestoneId).amount : p.released,
    })));
    setActiveProject(prev => ({
      ...prev,
      milestones: prev.milestones.map(m => m.id===milestoneId ? {...m, status:"approved"} : m),
      released: prev.released + (prev.milestones.find(m=>m.id===milestoneId)?.amount || 0),
    }));
  };

  const handleDispute = (milestoneId) => {
    setDisputeM(activeProject.milestones.find(m=>m.id===milestoneId));
  };

  const proj = projects.find(p=>p.id===activeProject.id) || projects[0];

  return (
    <div style={{ display:"flex", height:"calc(100vh - 58px)", overflow:"hidden" }}>

      {/* LEFT SIDEBAR */}
      <div style={{ width:260, borderRight:"1px solid #F0F0F0", background:"#FAFAFA", display:"flex", flexDirection:"column", flexShrink:0 }}>
        <div style={{ padding:"20px 16px 14px" }}>
          <SectionLabel>Mis proyectos</SectionLabel>
        </div>
        <div style={{ overflowY:"auto", flex:1, padding:"0 8px 16px" }}>
          {projects.map(p=>(
            <div key={p.id} onClick={()=>{ setActiveProject(p); setActiveTab("hitos"); }}
              style={{ borderRadius:10, padding:"12px 14px", marginBottom:4, cursor:"pointer", background: activeProject.id===p.id?"#fff":"transparent", border: activeProject.id===p.id?"1px solid #E5E7EB":"1px solid transparent", transition:"all 0.15s" }}>
              <div style={{ fontSize:13, fontWeight:650, color:"#111", marginBottom:5, lineHeight:1.4 }}>{p.title}</div>
              <div style={{ display:"flex", gap:6, alignItems:"center", marginBottom:6 }}>
                <TierBadge tier={p.tier} />
                <StatusBadge status={p.status} />
              </div>
              <div style={{ fontSize:11.5, color:"#9CA3AF" }}>{p.expert.name} · {p.daysLeft}d restantes</div>
              <div style={{ marginTop:8, height:3, background:"#F0F0F0", borderRadius:2 }}>
                <div style={{ width:`${p.progress}%`, height:"100%", background:"#0A0A0A", borderRadius:2 }} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ padding:"12px 16px", borderTop:"1px solid #F0F0F0" }}>
          <Btn variant="dark" full>+ Nuevo proyecto</Btn>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column" }}>
        {/* Project header */}
        <div style={{ padding:"24px 28px 0", borderBottom:"1px solid #F0F0F0" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
            <div>
              <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6 }}>
                <TierBadge tier={proj.tier} />
                <StatusBadge status={proj.status} />
                <span style={{ fontSize:12, color:"#9CA3AF" }}>{proj.daysLeft} días restantes</span>
              </div>
              <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px", color:"#0A0A0A" }}>{proj.title}</h2>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <Avatar initials={proj.expert.avatar} size={34} />
              <div>
                <div style={{ fontSize:13, fontWeight:650 }}>{proj.expert.name}</div>
                <div style={{ fontSize:11.5, color:"#9CA3AF" }}>{proj.expert.role}</div>
              </div>
            </div>
          </div>

          {/* Escrow summary */}
          <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:10, padding:"14px 18px", marginBottom:16 }}>
            <EscrowBar total={proj.total} released={proj.released} />
          </div>

          {/* Tabs */}
          <div style={{ display:"flex", gap:0 }}>
            {["hitos","chat","archivos"].map(t=>(
              <button key={t} onClick={()=>setActiveTab(t)} style={{ background:"none", border:"none", borderBottom: activeTab===t?"2px solid #0A0A0A":"2px solid transparent", padding:"10px 18px 11px", fontSize:13.5, fontWeight: activeTab===t?650:500, color: activeTab===t?"#0A0A0A":"#9CA3AF", cursor:"pointer", fontFamily:"inherit", textTransform:"capitalize", transition:"color 0.15s" }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div style={{ flex:1, padding:"20px 28px", overflow:"hidden", display:"flex", flexDirection:"column" }}>
          {activeTab==="hitos" && (
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                <SectionLabel>Hitos del proyecto</SectionLabel>
                <span style={{ fontSize:12, color:"#9CA3AF" }}>
                  {proj.milestones.filter(m=>m.status==="approved").length}/{proj.milestones.length} completados
                </span>
              </div>
              <Card style={{ padding:"0 20px" }}>
                {proj.milestones.map(m=>(
                  <MilestoneRow key={m.id} m={m} isCompany={true} onApprove={handleApprove} onDispute={handleDispute} />
                ))}
              </Card>
              {proj.milestones.some(m=>m.status==="review") && (
                <div style={{ marginTop:14, background:"#FFFBEB", border:"1px solid #FDE68A", borderRadius:10, padding:"12px 16px", fontSize:13, color:"#92400E", display:"flex", gap:10, alignItems:"center" }}>
                  <span style={{ fontSize:16 }}>⏱</span>
                  <span>Tienes <strong>hitos pendientes de aprobación</strong>. Si no los apruebas o disputas en 72h, se liberan automáticamente.</span>
                </div>
              )}
            </div>
          )}

          {activeTab==="chat" && (
            <Card style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", height:"calc(100vh - 320px)" }}>
              <div style={{ padding:"14px 16px", borderBottom:"1px solid #F0F0F0", display:"flex", gap:10, alignItems:"center" }}>
                <Avatar initials={proj.expert.avatar} size={30} />
                <div>
                  <div style={{ fontSize:13.5, fontWeight:650 }}>{proj.expert.name}</div>
                  <div style={{ fontSize:11, color:"#22C55E", fontWeight:600 }}>● En línea</div>
                </div>
              </div>
              <ChatPanel messages={proj.messages} isCompany={true} />
            </Card>
          )}

          {activeTab==="archivos" && (
            <Card style={{ padding:24 }}>
              <SectionLabel>Archivos del proyecto</SectionLabel>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {[["📄","Reporte de auditoría CRM.pdf","Valentina Ríos","14 Mar","2.4 MB"],["📊","Lead scoring model v1.xlsx","Valentina Ríos","16 Mar","890 KB"],["📝","Documentación técnica.md","Valentina Ríos","17 Mar","124 KB"]].map(([icon,name,by,date,size])=>(
                  <div key={name} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:8 }}>
                    <span style={{ fontSize:20 }}>{icon}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13.5, fontWeight:600 }}>{name}</div>
                      <div style={{ fontSize:12, color:"#9CA3AF", marginTop:1 }}>Subido por {by} · {date}</div>
                    </div>
                    <div style={{ fontSize:12, color:"#9CA3AF", marginRight:8 }}>{size}</div>
                    <Btn variant="ghost" small>Descargar</Btn>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* RIGHT PANEL — summary */}
      <div style={{ width:240, borderLeft:"1px solid #F0F0F0", padding:"20px 16px", background:"#FAFAFA", flexShrink:0, overflowY:"auto" }}>
        <SectionLabel>Resumen financiero</SectionLabel>
        {[["Total del proyecto", `$${proj.total}`], ["En escrow (seguro)", `$${proj.total - proj.released}`], ["Liberado al experto", `$${proj.released}`], ["Tu comisión NexusAI", `$${Math.round(proj.total*0.15)}`]].map(([l,v])=>(
          <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #F3F4F6" }}>
            <span style={{ fontSize:12.5, color:"#666" }}>{l}</span>
            <span style={{ fontSize:13, fontWeight:700, color:"#0A0A0A" }}>{v}</span>
          </div>
        ))}

        <div style={{ marginTop:20 }}>
          <SectionLabel>Progreso general</SectionLabel>
          <div style={{ fontSize:32, fontWeight:700, letterSpacing:"-1px", marginBottom:4 }}>{proj.progress}%</div>
          <div style={{ height:6, background:"#F0F0F0", borderRadius:3, overflow:"hidden" }}>
            <div style={{ width:`${proj.progress}%`, height:"100%", background:"#0A0A0A", borderRadius:3, transition:"width 0.5s" }} />
          </div>
          <div style={{ fontSize:12, color:"#9CA3AF", marginTop:6 }}>{proj.daysLeft} días restantes</div>
        </div>

        <div style={{ marginTop:20 }}>
          <SectionLabel>Acciones</SectionLabel>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <Btn variant="ghost" full small>📎 Subir archivo</Btn>
            <Btn variant="ghost" full small>📋 Ver contrato</Btn>
            <Btn variant="outline" full small>⚑ Reportar problema</Btn>
          </div>
        </div>
      </div>

      {disputeM && <DisputeModal milestone={disputeM} onClose={()=>setDisputeM(null)} />}
    </div>
  );
}

// ─── EXPERT DASHBOARD ─────────────────────────────────────────────────────────
function ExpertDashboard() {
  const [activeProject, setActiveProject] = useState(EXPERT_PROJECTS[0]);
  const [activeTab, setActiveTab] = useState("hitos");

  const totalEarned = EXPERT_PROJECTS.reduce((a,p)=>a+p.earned,0);
  const totalPending = EXPERT_PROJECTS.reduce((a,p)=>a+p.pending,0);

  return (
    <div style={{ display:"flex", height:"calc(100vh - 58px)", overflow:"hidden" }}>

      {/* LEFT SIDEBAR */}
      <div style={{ width:260, borderRight:"1px solid #F0F0F0", background:"#FAFAFA", display:"flex", flexDirection:"column", flexShrink:0 }}>
        {/* Earnings summary */}
        <div style={{ padding:"20px 16px", borderBottom:"1px solid #F0F0F0" }}>
          <SectionLabel>Mis ganancias</SectionLabel>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:9, padding:"12px" }}>
              <div style={{ fontSize:18, fontWeight:700, letterSpacing:"-0.6px", color:"#15803D" }}>${totalEarned}</div>
              <div style={{ fontSize:11, color:"#9CA3AF", marginTop:2 }}>Liberado</div>
            </div>
            <div style={{ background:"#fff", border:"1px solid #E5E7EB", borderRadius:9, padding:"12px" }}>
              <div style={{ fontSize:18, fontWeight:700, letterSpacing:"-0.6px", color:"#2563EB" }}>${totalPending}</div>
              <div style={{ fontSize:11, color:"#9CA3AF", marginTop:2 }}>En escrow</div>
            </div>
          </div>
        </div>

        {/* Projects list */}
        <div style={{ padding:"14px 8px 8px", flex:1, overflowY:"auto" }}>
          <div style={{ padding:"0 8px", marginBottom:8 }}>
            <SectionLabel>Proyectos activos</SectionLabel>
          </div>
          {EXPERT_PROJECTS.map(p=>(
            <div key={p.id} onClick={()=>{ setActiveProject(p); setActiveTab("hitos"); }}
              style={{ borderRadius:10, padding:"12px 14px", marginBottom:4, cursor:"pointer", background: activeProject.id===p.id?"#fff":"transparent", border: activeProject.id===p.id?"1px solid #E5E7EB":"1px solid transparent", transition:"all 0.15s" }}>
              <div style={{ fontSize:13, fontWeight:650, color:"#111", marginBottom:5, lineHeight:1.4 }}>{p.title}</div>
              <div style={{ display:"flex", gap:6, marginBottom:6 }}>
                <TierBadge tier={p.tier} />
              </div>
              <div style={{ fontSize:11.5, color:"#9CA3AF" }}>{p.company.name} · ${p.earned} ganado</div>
              <div style={{ marginTop:8, height:3, background:"#F0F0F0", borderRadius:2 }}>
                <div style={{ width:`${p.progress}%`, height:"100%", background:"#0A0A0A", borderRadius:2 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column" }}>
        <div style={{ padding:"24px 28px 0", borderBottom:"1px solid #F0F0F0" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
            <div>
              <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6 }}>
                <TierBadge tier={activeProject.tier} />
                <StatusBadge status={activeProject.status} />
              </div>
              <h2 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.7px" }}>{activeProject.title}</h2>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <Avatar initials={activeProject.company.avatar} size={34} />
              <div>
                <div style={{ fontSize:13, fontWeight:650 }}>{activeProject.company.name}</div>
                <div style={{ fontSize:11.5, color:"#9CA3AF" }}>Empresa cliente</div>
              </div>
            </div>
          </div>

          {/* Earnings bar */}
          <div style={{ background:"#F9FAFB", border:"1px solid #F0F0F0", borderRadius:10, padding:"14px 18px", marginBottom:16 }}>
            <EscrowBar total={activeProject.total} released={activeProject.earned} />
          </div>

          <div style={{ display:"flex", gap:0 }}>
            {["hitos","chat"].map(t=>(
              <button key={t} onClick={()=>setActiveTab(t)} style={{ background:"none", border:"none", borderBottom: activeTab===t?"2px solid #0A0A0A":"2px solid transparent", padding:"10px 18px 11px", fontSize:13.5, fontWeight: activeTab===t?650:500, color: activeTab===t?"#0A0A0A":"#9CA3AF", cursor:"pointer", fontFamily:"inherit", textTransform:"capitalize", transition:"color 0.15s" }}>{t}</button>
            ))}
          </div>
        </div>

        <div style={{ flex:1, padding:"20px 28px", overflow:"hidden", display:"flex", flexDirection:"column" }}>
          {activeTab==="hitos" && (
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                <SectionLabel>Hitos del proyecto</SectionLabel>
                <span style={{ fontSize:12, color:"#9CA3AF" }}>
                  {activeProject.milestones.filter(m=>m.status==="approved").length}/{activeProject.milestones.length} aprobados
                </span>
              </div>
              <Card style={{ padding:"0 20px" }}>
                {activeProject.milestones.map(m=>(
                  <MilestoneRow key={m.id} m={m} isCompany={false} onApprove={()=>{}} onDispute={()=>{}} />
                ))}
              </Card>
              <div style={{ marginTop:14, background:"#EFF6FF", border:"1px solid #BFDBFE", borderRadius:10, padding:"12px 16px", fontSize:13, color:"#1D4ED8", display:"flex", gap:10, alignItems:"center" }}>
                <span style={{ fontSize:16 }}>🔒</span>
                <span>El dinero está <strong>seguro en escrow</strong>. Se libera automáticamente cuando la empresa aprueba cada hito.</span>
              </div>
            </div>
          )}
          {activeTab==="chat" && (
            <Card style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", height:"calc(100vh - 320px)" }}>
              <div style={{ padding:"14px 16px", borderBottom:"1px solid #F0F0F0", display:"flex", gap:10, alignItems:"center" }}>
                <Avatar initials={activeProject.company.avatar} size={30} />
                <div>
                  <div style={{ fontSize:13.5, fontWeight:650 }}>{activeProject.company.name}</div>
                  <div style={{ fontSize:11, color:"#22C55E", fontWeight:600 }}>● En línea</div>
                </div>
              </div>
              <ChatPanel messages={COMPANY_PROJECTS[0].messages} isCompany={false} />
            </Card>
          )}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div style={{ width:240, borderLeft:"1px solid #F0F0F0", padding:"20px 16px", background:"#FAFAFA", flexShrink:0 }}>
        <SectionLabel>Mis finanzas</SectionLabel>
        {[["Proyecto total",`$${activeProject.total}`],["Ganado hasta hoy",`$${activeProject.earned}`],["Pendiente en escrow",`$${activeProject.pending}`],["Fee NexusAI (15%)",`-$${Math.round(activeProject.total*0.15)}`]].map(([l,v])=>(
          <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #F3F4F6" }}>
            <span style={{ fontSize:12.5, color:"#666" }}>{l}</span>
            <span style={{ fontSize:13, fontWeight:700, color: v.startsWith("-")?"#B91C1C":"#0A0A0A" }}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop:20 }}>
          <SectionLabel>Reputación</SectionLabel>
          <div style={{ textAlign:"center", padding:"16px 0" }}>
            <div style={{ fontSize:36, fontWeight:700, letterSpacing:"-1px" }}>4.98</div>
            <div style={{ fontSize:18, marginTop:2 }}>⭐⭐⭐⭐⭐</div>
            <div style={{ fontSize:12, color:"#9CA3AF", marginTop:4 }}>34 proyectos completados</div>
          </div>
        </div>
        <div style={{ marginTop:4 }}>
          <SectionLabel>Acciones</SectionLabel>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <Btn variant="ghost" full small>📎 Subir entregable</Btn>
            <Btn variant="ghost" full small>📋 Ver contrato</Btn>
            <Btn variant="dark" full small>💳 Retirar fondos</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("company");

  return (
    <div style={{ fontFamily:"'Inter', system-ui, sans-serif", background:"#FAFAFA", color:"#0A0A0A", minHeight:"100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#FAFAFA} ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:50, background:"rgba(250,250,250,0.92)", backdropFilter:"blur(16px)", borderBottom:"1px solid #F0F0F0", padding:"0 24px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:24 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:27, height:27, background:"#0A0A0A", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ color:"#fff", fontSize:13, fontWeight:800 }}>N</span>
            </div>
            <span style={{ fontWeight:700, fontSize:15, letterSpacing:"-0.3px" }}>NexusAI</span>
          </div>
          {/* Toggle company / expert */}
          <div style={{ display:"flex", background:"#F4F4F5", borderRadius:8, padding:3, gap:2 }}>
            {[["company","Vista empresa"],["expert","Vista experto"]].map(([v,l])=>(
              <button key={v} onClick={()=>setView(v)} style={{ background: view===v?"#fff":"transparent", border: view===v?"1px solid #E5E7EB":"1px solid transparent", borderRadius:6, padding:"5px 14px", fontSize:12.5, fontWeight: view===v?650:500, cursor:"pointer", fontFamily:"inherit", color: view===v?"#0A0A0A":"#888", boxShadow: view===v?"0 1px 3px rgba(0,0,0,0.08)":"none", transition:"all 0.15s" }}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <div style={{ width:32, height:32, borderRadius:8, background:"#F0FDF4", border:"1px solid #BBF7D0", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#15803D" }}>
            {view==="company"?"TC":"VR"}
          </div>
          <div>
            <div style={{ fontSize:13, fontWeight:650 }}>{view==="company"?"TechCorp LATAM":"Valentina Ríos"}</div>
            <div style={{ fontSize:11, color:"#9CA3AF" }}>{view==="company"?"Empresa":"Experto Elite"}</div>
          </div>
        </div>
      </nav>

      {view==="company" ? <CompanyDashboard /> : <ExpertDashboard />}
    </div>
  );
}
