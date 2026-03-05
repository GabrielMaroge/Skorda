import { useState, useRef, useEffect } from "react";

const C = {
  paper:   "#F2EFE8",
  paper2:  "#EAE6DC",
  paper3:  "#DDD8CC",
  soil:    "#1A1C17",
  soil2:   "#252820",
  soil3:   "#2F3328",
  lichen:  "#5C7A4E",
  lichenL: "#7A9B6A",
  lichenD: "#3D5434",
  fog:     "rgba(242,239,232,0.08)",
  // Status — luminous but not garish, readable on dark
  urgentBg:   "rgba(210,120,60,0.18)",
  urgentCol:  "#E8935A",   // warm orange — clearly urgent, not red-alarm
  warnBg:     "rgba(195,160,60,0.15)",
  warnCol:    "#D4B85A",   // golden — moderate
  safeBg:     "rgba(92,122,78,0.14)",
  safeCol:    "#7FB36A",   // soft green — fine
  expiredBg:  "rgba(180,70,60,0.18)",
  expiredCol: "#CC7065",   // muted red — expired
  // Text on dark
  t1: "#EDE9E0",
  t2: "#A8A89E",
  t3: "#60635C",
  // Semantic
  amber:  "#C4A84A",
  amberG: "rgba(196,168,74,0.12)",
  rust:   "#CC7065",
  rustG:  "rgba(204,112,101,0.10)",
  slate:  "#5A7A8A",
  // Borders
  bd: "rgba(242,239,232,0.08)",
  bdH:"rgba(242,239,232,0.14)",
};
const F  = "'Cormorant Garamond','Georgia',serif";
const FM = "'Figtree','Helvetica Neue',sans-serif";

const NATURE_VIDEO = "https://videos.pexels.com/video-files/3571264/3571264-uhd_2560_1440_25fps.mp4";
const NATURE_VIDEO2= "https://videos.pexels.com/video-files/1448735/1448735-uhd_2560_1440_24fps.mp4";
const NATURE_IMG   = "https://images.pexels.com/photos/1179229/pexels-photo-1179229.jpeg?auto=compress&cs=tinysrgb&w=1280";
const NATURE_IMG2  = "https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg?auto=compress&cs=tinysrgb&w=800";

// ── UTILS ─────────────────────────────────────────────────────────
function todayStr(){ return new Date().toISOString().split("T")[0]; }
function dateOffset(n){ const d=new Date(); d.setDate(d.getDate()+n); return d.toISOString().split("T")[0]; }
function daysLeft(exp){ const t=new Date(); t.setHours(0,0,0,0); return Math.round((new Date(exp)-t)/86400000); }
function daysAgo(a){ const t=new Date(); t.setHours(0,0,0,0); return Math.round((t-new Date(a))/86400000); }
function genCode(){ return String(Math.floor(100000+Math.random()*900000)); }
function fmtAmt(orig,pct){
  if(pct>=100)return orig;
  const n=parseFloat(orig),u=(orig||"").replace(/[\d.,]/g,"").trim().toLowerCase();
  if(!isNaN(n)){
    const r=n*pct/100;
    if(u==="st"||u===""){return r<0.5?"< 1 st":`ca ${Math.round(r)} st`;}
    if(u==="g"&&r<50)return `ca ${Math.round(r/5)*5}g`;
    return `ca ${Math.round(r*10)/10}${u}`;
  }
  return `${pct}%`;
}
function co2For(n,g){
  const s=n.toLowerCase();
  if(s.includes("nöt")||s.includes("biff"))return g/1000*27;
  if(s.includes("köttfärs"))return g/1000*15;
  if(s.includes("kyckling"))return g/1000*6.9;
  if(s.includes("lax")||s.includes("fisk"))return g/1000*5;
  if(s.includes("ost"))return g/1000*8;
  if(s.includes("mjölk")||s.includes("grädde")||s.includes("fil"))return g/1000*3.2;
  return g/1000*2;
}
function estGrams(a){
  const n=parseFloat(a)||200,u=(a||"").toLowerCase();
  if(u.includes("kg"))return n*1000;
  if(u.includes("liter")||(u.includes("l")&&!u.includes("dl")))return n*1000;
  if(u.includes("dl"))return n*100;
  if(u.includes("g"))return n;
  return n*200;
}
function estKr(name){
  const n=name.toLowerCase();
  if(n.includes("lax")||n.includes("biff"))return 68+Math.floor(Math.random()*25);
  if(n.includes("kött")||n.includes("kyckling"))return 48+Math.floor(Math.random()*18);
  return 14+Math.floor(Math.random()*20);
}
function pkgTip(name,wc){
  if(wc<1)return null;
  const n=name.toLowerCase();
  if(n.includes("gurka"))return "Prova minigurka (200g) — halverar svinnet.";
  if(n.includes("bröd"))return "Frys halvan direkt — ta skivor efter behov.";
  if(n.includes("mjölk"))return "Byt till 0,5L om ni inte hinner 1L.";
  if(n.includes("grädde"))return "1dl-pack: ta precis vad rätten kräver.";
  return `Ni slänger ${n} regelbundet — köp halverad mängd nästa gång.`;
}

// ── STATUS ────────────────────────────────────────────────────────
function urgStyle(days,store){
  if(store==="frys"){
    if(days<=14)return{col:C.warnCol,bg:C.warnBg,label:`${days}d kvar`,dot:C.warnCol};
    return{col:C.safeCol,bg:C.safeBg,label:`${days}d`,dot:C.safeCol};
  }
  if(days<0) return{col:C.expiredCol,bg:C.expiredBg,label:"Utgånget",dot:C.expiredCol};
  if(days===0)return{col:C.urgentCol,bg:C.urgentBg,label:"Idag",dot:C.urgentCol};
  if(days===1)return{col:C.urgentCol,bg:C.urgentBg,label:"Imorgon",dot:C.urgentCol};
  if(days<=3) return{col:C.warnCol,bg:C.warnBg,label:`${days} dagar`,dot:C.warnCol};
  return{col:C.safeCol,bg:C.safeBg,label:`${days} dagar`,dot:C.safeCol};
}

// ── SVG ICONS ─────────────────────────────────────────────────────
// All icons are 20×20 viewBox, thin stroke, no fill
const Ic = {
  // Categories
  dairy:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="2" width="8" height="4" rx="1"/><path d="M5 6h10l1 11H4L5 6z"/><path d="M8 10h4"/></svg>,
  meat:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3c1.5 1.5 1.5 4 0 5.5L8 14.5c-1 1-2.5 1-3.5 0s-1-2.5 0-3.5L10 5c1.5-1.5 3-2 4-2z"/><path d="M7 13l3-3"/><circle cx="15" cy="15" r="2"/></svg>,
  veg:      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 17V8"/><path d="M10 8C10 5 7 2 4 3c0 3 2 5 6 5z"/><path d="M10 8c0-3 3-6 6-5 0 3-2 5-6 5z"/><path d="M6 13c0-2 2-3 4-3s4 1 4 3"/></svg>,
  other:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="12" height="12" rx="2"/><path d="M4 9h12M9 4v12"/></svg>,
  // Stores
  fridge:   <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="10" height="16" rx="2"/><path d="M5 9h10"/><path d="M8 6v1M8 12v2"/></svg>,
  freezer:  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2v16M4 10h12M6 5l4 5-4 5M14 5l-4 5 4 5M4 7l6 3-6 3M16 7l-6 3 6 3"/></svg>,
  pantry:   <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="14" height="14" rx="1"/><path d="M3 7h14M3 12h14M8 7v5"/></svg>,
  // Nav
  home:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5L10 3l7 6.5V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/><path d="M7 18V12h6v6"/></svg>,
  plus:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M10 4v12M4 10h12"/></svg>,
  chart:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16V10M8 16V6M12 16v-4M16 16V8"/></svg>,
  person:   <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="10" cy="6" r="3"/><path d="M4 18c0-4 2.7-6 6-6s6 2 6 6"/></svg>,
  // Actions
  bell:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2a5 5 0 0 0-5 5v3l-1.5 2.5h13L15 10V7a5 5 0 0 0-5-5z"/><path d="M8.5 16a1.5 1.5 0 0 0 3 0"/></svg>,
  users:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="6" r="2.5"/><path d="M3 17c0-3 2.2-5 5-5s5 2 5 5"/><circle cx="15" cy="7" r="2"/><path d="M13 17c0-2 1-3.5 2.5-4"/></svg>,
  leaf:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 18c0-6 6-10 6-14-4 0-8 4-8 8"/><path d="M3 18c0-3 2-5 4-5"/><path d="M10 18H3"/></svg>,
  check:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><polyline points="4 10 8 14 16 6"/></svg>,
  trash:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 6 6 6 16 6"/><path d="M15 6l-.8 10H5.8L5 6"/><path d="M8 6V4h4v2"/></svg>,
  back:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M13 4L6 10l7 6"/></svg>,
  scan:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M4 7V4h3M13 4h3v3M16 13v3h-3M7 16H4v-3"/><line x1="4" y1="10" x2="16" y2="10"/></svg>,
  lock:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="9" width="10" height="8" rx="2"/><path d="M7 9V7a3 3 0 0 1 6 0v2"/><circle cx="10" cy="14" r="1" fill="currentColor"/></svg>,
  mail:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="16" height="11" rx="2"/><polyline points="2 5 10 12 18 5"/></svg>,
  eye:      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z"/><circle cx="10" cy="10" r="2.5"/></svg>,
  eyeOff:   <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M3 3l14 14M10 4c4.5 0 7.5 4.5 8 6-.5.7-1.3 2-2.5 3M4.5 5.5C3 6.8 2.2 8.5 2 10c.5 1.5 3.5 6 8 6a7 7 0 0 0 3.5-.9"/></svg>,
  fire:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2c0 4-5 6-5 10a5 5 0 0 0 10 0c0-4-2-6-2-8-1 2-3 3-3 6"/></svg>,
  right:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M7 4l6 6-6 6"/></svg>,
};

function Ico({name,size=18,col="currentColor",style={}}){
  return(
    <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:size,height:size,color:col,flexShrink:0,...style}}>
      {Ic[name]||Ic.other}
    </span>
  );
}

const G = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Figtree:wght@300;400;500;600&display=swap');
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0;}
  body{background:${C.soil};}
  ::selection{background:rgba(92,122,78,0.3);}
  input,select,textarea{font-family:'Figtree','Helvetica Neue',sans-serif;}
  input[type=date]::-webkit-calendar-picker-indicator{filter:invert(0.5) opacity(0.5);}
  ::-webkit-scrollbar{width:0;height:0;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
  @keyframes scaleIn{from{opacity:0;transform:scale(0.96)}to{opacity:1;transform:scale(1)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes pulse{0%,100%{opacity:0.8}50%{opacity:0.2}}
  @keyframes scanBar{0%{transform:translateY(0)}100%{transform:translateY(180px)}}
  @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
  @keyframes fog{0%,100%{opacity:0.6;transform:translateX(0)}50%{opacity:0.9;transform:translateX(-10px)}}
  @keyframes tabIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  @keyframes barGrow{from{width:0}to{}}
  @keyframes dotPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.4;transform:scale(0.7)}}
`;

// ── FOOTPRINT LOGO ────────────────────────────────────────────────
function Footprint({size=28,col=C.lichen}){
  const s=size/28;
  return(
    <svg width={size} height={size*1.55} viewBox="0 0 28 44" fill={col}>
      <ellipse cx="14" cy="39" rx="7" ry="4.8"/>
      <ellipse cx="14" cy="29" rx="5.8" ry="4.2"/>
      <ellipse cx="6.5" cy="22" rx="2.4" ry="3.0"/>
      <ellipse cx="10.5" cy="18.5" rx="2.3" ry="3.0"/>
      <ellipse cx="14.5" cy="17.2" rx="2.3" ry="3.0"/>
      <ellipse cx="18.5" cy="18.5" rx="2.1" ry="2.7"/>
      <ellipse cx="22"   cy="21"   rx="1.9" ry="2.4"/>
    </svg>
  );
}

// ── NATURE HERO ───────────────────────────────────────────────────
function NatureHero({height="100vh",children,style={}}){
  const vRef=useRef(null);
  useEffect(()=>{if(vRef.current)vRef.current.playbackRate=0.55;},[]);
  return(
    <div style={{position:"relative",height,overflow:"hidden",...style}}>
      <video ref={vRef} autoPlay muted loop playsInline
        style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",objectPosition:"center",filter:"saturate(0.65) brightness(0.7)"}}
        onError={e=>e.target.style.display="none"}>
        <source src={NATURE_VIDEO} type="video/mp4"/>
        <source src={NATURE_VIDEO2} type="video/mp4"/>
      </video>
      <div style={{position:"absolute",inset:0,backgroundImage:`url(${NATURE_IMG})`,backgroundSize:"cover",backgroundPosition:"center",filter:"saturate(0.65) brightness(0.7)",zIndex:0}}/>
      {/* gradient overlay — bottom heavy */}
      <div style={{position:"absolute",inset:0,zIndex:1,background:"linear-gradient(to bottom,rgba(26,28,23,0.15) 0%,rgba(26,28,23,0.05) 35%,rgba(26,28,23,0.65) 75%,rgba(26,28,23,1) 100%)"}}/>
      {/* fog wisps */}
      <div style={{position:"absolute",top:"12%",left:"-8%",width:"65%",height:"35%",zIndex:1,background:"radial-gradient(ellipse,rgba(230,228,218,0.06) 0%,transparent 70%)",animation:"fog 14s ease-in-out infinite",pointerEvents:"none"}}/>
      <div style={{position:"absolute",top:"28%",right:"-4%",width:"50%",height:"28%",zIndex:1,background:"radial-gradient(ellipse,rgba(230,228,218,0.04) 0%,transparent 70%)",animation:"fog 20s ease-in-out infinite reverse",pointerEvents:"none"}}/>
      <div style={{position:"relative",zIndex:2,height:"100%"}}>{children}</div>
    </div>
  );
}

// ── MICRO ─────────────────────────────────────────────────────────
// Status pill — the key component for readability
function StatusPill({u,small}){
  return(
    <span style={{
      display:"inline-flex",alignItems:"center",gap:5,
      background:u.bg,
      border:`1px solid ${u.col}35`,
      borderRadius:4,
      padding:small?"2px 8px":"3px 10px",
      fontSize:small?9:10,
      fontFamily:FM,fontWeight:500,
      letterSpacing:"0.08em",
      color:u.col,
      whiteSpace:"nowrap",
      textTransform:"uppercase",
    }}>
      {/* Breathing dot */}
      <span style={{width:5,height:5,borderRadius:"50%",background:u.col,display:"inline-block",flexShrink:0,animation:"dotPulse 2.2s ease-in-out infinite"}}/>
      {u.label}
    </span>
  );
}

function GCard({children,style={},onClick}){
  return(
    <div onClick={onClick} style={{borderRadius:10,background:"rgba(26,28,23,0.5)",border:"1px solid rgba(242,239,232,0.07)",backdropFilter:"blur(14px)",transition:"opacity 0.15s",cursor:onClick?"pointer":undefined,...style}}
      onMouseEnter={e=>{if(onClick)e.currentTarget.style.opacity="0.75";}}
      onMouseLeave={e=>{if(onClick)e.currentTarget.style.opacity="1";}}>
      {children}
    </div>
  );
}

function AmtBar({pct}){
  const col=pct>60?C.safeCol:pct>25?C.warnCol:C.urgentCol;
  return(
    <div style={{width:52,height:2,background:"rgba(242,239,232,0.08)",borderRadius:99}}>
      <div style={{width:`${pct}%`,height:"100%",background:col,borderRadius:99,animation:"barGrow 0.5s ease"}}/>
    </div>
  );
}

function SL({children,style={}}){
  return <div style={{fontSize:9,letterSpacing:"0.18em",textTransform:"uppercase",color:C.t3,fontFamily:FM,fontWeight:500,marginBottom:9,...style}}>{children}</div>;
}

function Donut({segments,size=100,thick=8,label,sub}){
  const r=size/2-thick/2,circ=2*Math.PI*r;
  const total=segments.reduce((s,x)=>s+x.v,0)||1;
  let off=0;
  return(
    <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(242,239,232,0.06)" strokeWidth={thick}/>
        {segments.map((sg,i)=>{const d=(sg.v/total)*circ,g=circ-d;const el=<circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={sg.c} strokeWidth={thick} strokeDasharray={`${d} ${g}`} strokeDashoffset={-off} strokeLinecap="round"/>;off+=d;return el;})}
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center"}}>
        <div style={{fontSize:14,fontFamily:F,fontStyle:"italic",fontWeight:300,color:C.t1,lineHeight:1}}>{label}</div>
        {sub&&<div style={{fontSize:8,color:C.t3,fontFamily:FM,letterSpacing:"0.1em",marginTop:3,textTransform:"uppercase"}}>{sub}</div>}
      </div>
    </div>
  );
}

function HBar({label,v,max,col,suffix=""}){
  const pct=max>0?Math.min(100,(v/max)*100):0;
  return(
    <div style={{marginBottom:13}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
        <span style={{fontSize:12,fontFamily:FM,color:C.t2,fontWeight:300}}>{label}</span>
        <span style={{fontSize:11,fontFamily:FM,color:C.t3,fontWeight:300}}>{typeof v==="number"?v.toFixed(v<1?2:1):v}{suffix}</span>
      </div>
      <div style={{height:2,background:"rgba(242,239,232,0.06)",borderRadius:99}}>
        <div style={{width:`${pct}%`,height:"100%",background:col,borderRadius:99,animation:"barGrow 0.6s ease"}}/>
      </div>
    </div>
  );
}

// ── SHEET ─────────────────────────────────────────────────────────
function Sheet({children,onClose,title}){
  return(
    <>
      <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(10,12,8,0.75)",zIndex:200,animation:"fadeIn 0.2s ease",backdropFilter:"blur(4px)"}}/>
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,background:C.soil2,borderRadius:"16px 16px 0 0",padding:"0 0 44px",zIndex:201,animation:"slideUp 0.28s cubic-bezier(0.32,0.72,0,1)",maxHeight:"88vh",overflowY:"auto",border:"1px solid rgba(242,239,232,0.07)",borderBottom:"none"}}>
        <div style={{position:"sticky",top:0,background:C.soil2,padding:"13px 24px 0",zIndex:1}}>
          <div style={{width:30,height:2,background:C.t3,borderRadius:99,margin:"0 auto 14px",opacity:0.35}}/>
          {title&&<div style={{fontSize:17,fontFamily:F,fontStyle:"italic",fontWeight:300,color:C.t1,marginBottom:13,paddingBottom:13,borderBottom:"1px solid rgba(242,239,232,0.07)"}}>{title}</div>}
        </div>
        <div style={{padding:"0 22px"}}>{children}</div>
      </div>
    </>
  );
}

// ── FIELD ─────────────────────────────────────────────────────────
function Field({label,children}){
  return(
    <div style={{marginBottom:14}}>
      <SL>{label}</SL>
      {children}
    </div>
  );
}

function TextInput({value,onChange,placeholder,type="text",right}){
  const [focused,setFocused]=useState(false);
  return(
    <div style={{position:"relative"}}>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{width:"100%",padding:"11px 13px",paddingRight:right?40:13,background:focused?"rgba(242,239,232,0.06)":"rgba(242,239,232,0.03)",border:`1px solid ${focused?`${C.lichen}55`:"rgba(242,239,232,0.09)"}`,borderRadius:8,fontSize:14,fontFamily:FM,outline:"none",color:C.t1,fontWeight:300,transition:"all 0.18s",caretColor:C.lichenL}}
        onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}/>
      {right&&<div style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)"}}>{right}</div>}
    </div>
  );
}

// ── DATA ──────────────────────────────────────────────────────────
const CATS=[{id:"mejeri",label:"Mejeri",ico:"dairy"},{id:"kott",label:"Kött & Fisk",ico:"meat"},{id:"gront",label:"Grönt",ico:"veg"},{id:"ovrigt",label:"Övrigt",ico:"other"}];
const STORES=[{id:"kyl",label:"Kylskåp",short:"Kyl",ico:"fridge"},{id:"frys",label:"Frys",short:"Frys",ico:"freezer"},{id:"skafferi",label:"Skafferi",short:"Skafferi",ico:"pantry"}];
const PRESERVE={
  kott:[{m:"Frys i portioner",d:"3–6 mån. Märk med datum.",i:"freezer"},{m:"Vakuumförpacka",d:"Fördubblar hållbarheten.",i:"other"},{m:"Marinera & frys",d:"Smakrikare när du tinar.",i:"veg"}],
  mejeri:[{m:"Frys mjölken",d:"Skaka efter tining.",i:"freezer"},{m:"Ost i smörpapper",d:"Håller dubbelt så länge.",i:"dairy"},{m:"Frys smöret",d:"Upp till ett år.",i:"freezer"}],
  gront:[{m:"Blanchera & frys",d:"Koka 2 min, kyl snabbt, frys.",i:"freezer"},{m:"Torka örter",d:"50° ugn eller häng.",i:"veg"},{m:"Pickla",d:"Ättika+socker+salt.",i:"pantry"}],
  ovrigt:[{m:"Lufttät burk",d:"Håller 2× längre.",i:"pantry"},{m:"Frys brödet",d:"Ta skivor efter behov.",i:"freezer"}],
};
const STORAGE_TIPS=[
  {food:"Potatis",tip:"Aldrig i kylen — kyla gör stärkelsen söt. Svalt, mörkt, torrt.",badge:"EJ KYL"},
  {food:"Tomater",tip:"Kyl dödar smaken. Rumstemperatur, borta från bananer.",badge:"EJ KYL"},
  {food:"Bröd",tip:"Kylen torkar ut brödet. Frys direkt om du inte äter inom 2 dagar.",badge:"EJ KYL"},
  {food:"Vitlök & Lök",tip:"Fukt i kylen ger mögel. Svalt och torrt.",badge:"EJ KYL"},
  {food:"Gurka",tip:"Skadas av kyla under 10°C. Varmaste hyllan i kylen, använd inom 3 dagar.",badge:"MAX 10°C"},
  {food:"Äpplen",tip:"Avger etylen — förstör grannfrukter. Förvara separat.",badge:"SEPARAT"},
  {food:"Avokado",tip:"Omogen: rumstemperatur. Mogen: kyl max 2 dagar.",badge:""},
  {food:"Honung",tip:"Evig hållbarhet i rumstemperatur. Kylen kristalliserar.",badge:"EJ KYL"},
];
const SEED_ITEMS=[
  {id:1,name:"Kycklingfilé",brand:"Guldfågeln",cat:"kott",  store:"kyl",  exp:dateOffset(1), added:dateOffset(-2),origAmt:"400g",pct:100,kr:52},
  {id:2,name:"Vispgrädde",  brand:"Arla",      cat:"mejeri",store:"kyl",  exp:dateOffset(3), added:dateOffset(-4),origAmt:"3dl", pct:60,kr:22},
  {id:3,name:"Mjölk 3%",    brand:"Arla",      cat:"mejeri",store:"kyl",  exp:dateOffset(2), added:dateOffset(-5),origAmt:"1L",  pct:40,kr:18},
  {id:4,name:"Spenat",      brand:"Garant",    cat:"gront", store:"kyl",  exp:dateOffset(1), added:dateOffset(-3),origAmt:"200g",pct:100,kr:25},
  {id:5,name:"Lax",         brand:"Lokalt",    cat:"kott",  store:"kyl",  exp:dateOffset(3), added:dateOffset(-1),origAmt:"300g",pct:100,kr:68},
  {id:6,name:"Köttfärs",    brand:"Scan",      cat:"kott",  store:"frys", exp:dateOffset(60),added:dateOffset(-10),origAmt:"500g",pct:100,kr:55},
  {id:7,name:"Paprika",     brand:"ICA",       cat:"gront", store:"kyl",  exp:dateOffset(5), added:dateOffset(-2),origAmt:"3 st",pct:100,kr:20},
];
const SEED_WASTE=[
  {id:101,name:"Gurka",    brand:"ICA",   date:dateOffset(-3), origAmt:"1 st",  kr:12,co2:0.06},
  {id:102,name:"Fil",      brand:"Arla",  date:dateOffset(-8), origAmt:"1L",    kr:16,co2:0.32},
  {id:103,name:"Broccoli", brand:"Garant",date:dateOffset(-12),origAmt:"300g",  kr:22,co2:0.21},
  {id:104,name:"Lax",      brand:"Lokalt",date:dateOffset(-20),origAmt:"200g",  kr:45,co2:1.00},
];
const BLANK={name:"",brand:"",cat:"mejeri",store:"kyl",exp:dateOffset(5),origAmt:"",pct:100,kr:0};
const MEMBERS=[{n:"Erik",role:"Förälder",items:4},{n:"Anna",role:"Förälder",items:2},{n:"Maja",role:"Barn",items:1}];

// ── LOGIN ─────────────────────────────────────────────────────────
function Login({onLogin}){
  const [mode,setMode]=useState("choice");
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [showPass,setShowPass]=useState(false);
  const [pin,setPin]=useState("");
  const [pinErr,setPinErr]=useState(false);
  const [loading,setLoading]=useState(false);
  const [done,setDone]=useState(false);

  function doEmail(e){
    e&&e.preventDefault();
    if(!email.includes("@"))return;
    setLoading(true);
    setTimeout(()=>{setDone(true);},1800);
    setTimeout(()=>onLogin("Erik","adult"),2400);
  }
  function tryPin(){
    if(pin==="1234")onLogin("Maja","child");
    else{setPinErr(true);setPin("");setTimeout(()=>setPinErr(false),900);}
  }

  return(
    <div style={{minHeight:"100vh",maxWidth:430,margin:"0 auto",overflow:"hidden"}}>
      <style>{G}</style>
      <NatureHero height="100vh">
        <div style={{display:"flex",flexDirection:"column",justifyContent:"space-between",height:"100%"}}>
          {/* Wordmark top */}
          <div style={{padding:"60px 32px 0",animation:"fadeUp 0.9s ease"}}>
            <div style={{display:"flex",alignItems:"flex-end",gap:10,marginBottom:28}}>
              <Footprint size={22} col={C.t1}/>
              <span style={{fontSize:10,letterSpacing:"0.28em",textTransform:"uppercase",color:C.t2,fontFamily:FM,fontWeight:400,paddingBottom:2}}>Skörda</span>
            </div>
            <h1 style={{fontSize:42,fontWeight:300,fontFamily:F,fontStyle:"italic",color:C.t1,lineHeight:1.08,letterSpacing:"-0.5px"}}>Rädda maten.<br/>Rädda planeten.</h1>
            <p style={{marginTop:14,fontSize:12,fontFamily:FM,fontWeight:300,color:C.t2,lineHeight:1.75,maxWidth:270}}>
              Varje år slängs mat för 1 500 kr per hushåll i Sverige. Skörda hjälper er äta upp — inte slänga.
            </p>
          </div>

          {/* Auth panel */}
          <div style={{padding:"0 22px 48px",animation:"fadeUp 0.7s ease 0.25s both"}}>
            {mode==="choice"&&(
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                <button onClick={()=>setMode("email")}
                  style={{width:"100%",background:C.lichen,color:C.paper,border:"none",borderRadius:10,padding:"15px 20px",fontSize:13,cursor:"pointer",fontFamily:FM,fontWeight:500,display:"flex",alignItems:"center",gap:12,textAlign:"left",transition:"background 0.18s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=C.lichenD}
                  onMouseLeave={e=>e.currentTarget.style.background=C.lichen}>
                  <div style={{width:34,height:34,borderRadius:8,background:"rgba(242,239,232,0.15)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <Ico name="mail" size={16} col={C.paper}/>
                  </div>
                  <div>
                    <div>Logga in med e-post</div>
                    <div style={{fontSize:10,color:"rgba(242,239,232,0.55)",fontWeight:300,marginTop:1}}>Kostnadsfritt konto</div>
                  </div>
                </button>
                <button onClick={()=>setMode("pin")}
                  style={{width:"100%",background:"rgba(242,239,232,0.06)",color:C.t1,border:"1px solid rgba(242,239,232,0.10)",borderRadius:10,padding:"15px 20px",fontSize:13,cursor:"pointer",fontFamily:FM,fontWeight:300,display:"flex",alignItems:"center",gap:12,textAlign:"left",transition:"background 0.18s"}}
                  onMouseEnter={e=>e.currentTarget.style.background="rgba(242,239,232,0.10)"}
                  onMouseLeave={e=>e.currentTarget.style.background="rgba(242,239,232,0.06)"}>
                  <div style={{width:34,height:34,borderRadius:8,background:"rgba(242,239,232,0.05)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <Ico name="lock" size={16} col={C.t3}/>
                  </div>
                  <div>
                    <div>Barn-PIN</div>
                    <div style={{fontSize:10,color:C.t3,fontWeight:300,marginTop:1}}>4-siffrig kod från förälder</div>
                  </div>
                </button>
                <p style={{textAlign:"center",fontSize:10,color:C.t3,fontFamily:FM,marginTop:10,lineHeight:1.6,fontWeight:300,letterSpacing:"0.02em"}}>Vi säljer aldrig persondata.</p>
              </div>
            )}

            {mode==="email"&&(
              <div style={{animation:"fadeUp 0.28s ease"}}>
                {!done?(
                  <GCard style={{padding:"20px",marginBottom:10}}>
                    <Field label="E-postadress">
                      <TextInput value={email} onChange={e=>setEmail(e.target.value)} placeholder="din@epost.se" type="email"/>
                    </Field>
                    <Field label="Lösenord">
                      <TextInput value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••" type={showPass?"text":"password"}
                        right={<button onClick={()=>setShowPass(s=>!s)} style={{background:"none",border:"none",cursor:"pointer",padding:0,color:C.t3,display:"flex"}}><Ico name={showPass?"eyeOff":"eye"} size={15} col={C.t3}/></button>}/>
                    </Field>
                    <button onClick={doEmail} style={{width:"100%",background:email.includes("@")&&pass.length>=6?C.lichen:"rgba(242,239,232,0.06)",color:email.includes("@")&&pass.length>=6?C.paper:C.t3,border:"none",borderRadius:8,padding:"13px",fontSize:13,cursor:"pointer",fontFamily:FM,fontWeight:500,transition:"all 0.2s"}}>
                      {loading?<span style={{display:"inline-block",width:16,height:16,border:`1.5px solid ${C.paper}`,borderTopColor:"transparent",borderRadius:"50%",animation:"spin 1s linear infinite"}}/>:"Logga in →"}
                    </button>
                    <p style={{textAlign:"center",fontSize:10,color:C.t3,fontFamily:FM,marginTop:10,fontWeight:300}}>Inget konto? Skapas automatiskt.</p>
                  </GCard>
                ):(
                  <div style={{textAlign:"center",padding:"32px 0",animation:"scaleIn 0.3s ease"}}>
                    <div style={{fontFamily:F,fontStyle:"italic",fontSize:20,color:C.lichenL,fontWeight:300}}>Välkommen</div>
                  </div>
                )}
                <button onClick={()=>setMode("choice")} style={{width:"100%",background:"none",border:"none",color:C.t3,fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:300,padding:"8px"}}>← Tillbaka</button>
              </div>
            )}

            {mode==="pin"&&(
              <div style={{animation:"fadeUp 0.28s ease"}}>
                <GCard style={{padding:"22px",marginBottom:10}}>
                  <div style={{textAlign:"center",marginBottom:20}}>
                    <div style={{fontSize:15,fontFamily:F,fontStyle:"italic",fontWeight:300,color:C.t1}}>Ange din PIN-kod</div>
                    <div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:2,fontWeight:300}}>4 siffror från din förälder</div>
                  </div>
                  <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:16,animation:pinErr?"shake 0.4s ease":undefined}}>
                    {[0,1,2,3].map(i=>(
                      <div key={i} style={{width:44,height:50,borderRadius:8,border:`1px solid ${pinErr?"rgba(204,112,101,0.5)":pin.length>i?"rgba(92,122,78,0.5)":"rgba(242,239,232,0.10)"}`,background:pin.length>i?"rgba(92,122,78,0.08)":"rgba(242,239,232,0.02)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:C.safeCol,transition:"all 0.12s"}}>
                        {pin.length>i?"·":""}
                      </div>
                    ))}
                  </div>
                  {pinErr&&<div style={{textAlign:"center",fontSize:10,color:C.urgentCol,fontFamily:FM,marginBottom:10,fontWeight:300}}>Fel PIN — försök igen</div>}
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:5}}>
                    {[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((k,i)=>(
                      <button key={i} onClick={()=>{
                        if(k==="⌫")setPin(p=>p.slice(0,-1));
                        else if(k!==""&&pin.length<4){const np=pin+k;setPin(np);if(np.length===4)setTimeout(()=>tryPin(),60);}
                      }} style={{padding:"13px",border:`1px solid ${k===""?"transparent":"rgba(242,239,232,0.07)"}`,borderRadius:7,background:k===""?"transparent":"rgba(242,239,232,0.03)",color:C.t1,fontSize:k==="⌫"?13:17,fontFamily:FM,fontWeight:300,cursor:k===""?"default":"pointer",transition:"background 0.1s"}}
                        onMouseEnter={e=>{if(k!=="")e.currentTarget.style.background="rgba(242,239,232,0.09)";}}
                        onMouseLeave={e=>{e.currentTarget.style.background=k===""?"transparent":"rgba(242,239,232,0.03)";}}>
                        {k}
                      </button>
                    ))}
                  </div>
                </GCard>
                <button onClick={()=>setMode("choice")} style={{width:"100%",background:"none",border:"none",color:C.t3,fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:300,padding:"7px"}}>← Tillbaka</button>
                <p style={{textAlign:"center",fontSize:9,color:C.t3,fontFamily:FM,fontWeight:300,letterSpacing:"0.04em"}}>Demo-PIN: 1234</p>
              </div>
            )}
          </div>
        </div>
      </NatureHero>
    </div>
  );
}

// ── NAV ───────────────────────────────────────────────────────────
function NavBar({active,setActive,notifCount}){
  const tabs=[
    {id:"hem",label:"Hem",ico:"home"},
    {id:"lagg-till",label:"Lägg till",ico:"plus"},
    {id:"data",label:"Data",ico:"chart"},
    {id:"profil",label:"Profil",ico:"person"},
  ];
  return(
    <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,background:"rgba(22,24,18,0.94)",backdropFilter:"blur(20px)",borderTop:"1px solid rgba(242,239,232,0.05)",padding:"10px 10px 28px",zIndex:100,display:"flex"}}>
      {tabs.map(t=>{
        const isA=active===t.id;
        return(
          <button key={t.id} onClick={()=>setActive(t.id)} style={{flex:1,background:"none",border:"none",cursor:"pointer",padding:"5px 3px",display:"flex",flexDirection:"column",alignItems:"center",gap:4,position:"relative",transition:"all 0.18s"}}>
            <div style={{width:36,height:26,borderRadius:8,background:isA?"rgba(92,122,78,0.16)":"transparent",display:"flex",alignItems:"center",justifyContent:"center",transition:"background 0.2s"}}>
              {t.id==="lagg-till"
                ?<div style={{width:22,height:22,borderRadius:6,background:isA?C.lichen:"rgba(242,239,232,0.05)",border:isA?"none":"1px solid rgba(242,239,232,0.09)",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.18s"}}>
                  <Ico name="plus" size={13} col={isA?C.paper:C.t3}/>
                </div>
                :<Ico name={t.ico} size={17} col={isA?C.lichenL:C.t3}/>
              }
            </div>
            <span style={{fontSize:9,fontFamily:FM,fontWeight:isA?500:300,color:isA?C.lichenL:C.t3,letterSpacing:"0.1em",textTransform:"uppercase",transition:"color 0.2s"}}>{t.label}</span>
            {t.id==="hem"&&notifCount>0&&<span style={{position:"absolute",top:3,right:"20%",width:5,height:5,borderRadius:"50%",background:C.urgentCol,border:`1.5px solid ${C.soil}`}}/>}
          </button>
        );
      })}
    </div>
  );
}

// ── ITEM ROW ──────────────────────────────────────────────────────
function ItemRow({item,wasteFreq,onClick,index=0}){
  const u=urgStyle(daysLeft(item.exp),item.store);
  const tip=pkgTip(item.name,wasteFreq[item.name]||0);
  const cat=CATS.find(c=>c.id===item.cat);
  return(
    <div style={{animation:`fadeUp 0.28s ease ${index*0.05}s both`}}>
      <div onClick={onClick} style={{display:"flex",alignItems:"center",padding:"13px 0",borderBottom:"1px solid rgba(242,239,232,0.05)",cursor:"pointer",gap:13,transition:"opacity 0.15s"}}
        onMouseEnter={e=>e.currentTarget.style.opacity="0.6"}
        onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
        <div style={{width:36,height:36,borderRadius:8,background:"rgba(242,239,232,0.04)",border:"1px solid rgba(242,239,232,0.07)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          <Ico name={cat?.ico||"other"} size={16} col={C.t3}/>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"baseline",gap:7,marginBottom:5}}>
            <span style={{fontSize:13,fontWeight:400,color:C.t1,fontFamily:FM}}>{item.name}</span>
            {item.brand&&<span style={{fontSize:10,color:C.t3,fontFamily:FM,fontWeight:300}}>{item.brand}</span>}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <AmtBar pct={item.pct}/>
            <span style={{fontSize:10,color:C.t3,fontFamily:FM,fontWeight:300}}>{fmtAmt(item.origAmt,item.pct)} kvar</span>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:7,flexShrink:0}}>
          <StatusPill u={u} small/>
          <Ico name="right" size={14} col={C.t3}/>
        </div>
      </div>
      {tip&&(
        <div style={{background:C.amberG,border:`1px solid ${C.amber}20`,borderRadius:6,padding:"7px 11px",marginBottom:3,marginTop:2,fontSize:11,fontFamily:FM,color:C.amber,lineHeight:1.5,fontWeight:300}}>
          {tip}
        </div>
      )}
    </div>
  );
}

// ── DETAIL ────────────────────────────────────────────────────────
function DetailView({item,wasteFreq,onClose,onRemove,onSetPct}){
  const [editPct,setEditPct]=useState(false);
  const [pctIn,setPctIn]=useState(String(item.pct));
  const u=urgStyle(daysLeft(item.exp),item.store);
  const grams=estGrams(item.origAmt)*(item.pct/100);
  const co2=co2For(item.name,grams);
  const tip=pkgTip(item.name,wasteFreq[item.name]||0);
  const cat=CATS.find(c=>c.id===item.cat);

  return(
    <div style={{position:"fixed",inset:0,background:C.soil,zIndex:150,overflowY:"auto",animation:"fadeIn 0.2s ease",maxWidth:430,margin:"0 auto"}}>
      <style>{G}</style>
      <div style={{position:"relative",height:130,overflow:"hidden"}}>
        <img src={NATURE_IMG2} alt="" style={{width:"100%",height:"100%",objectFit:"cover",filter:"saturate(0.5) brightness(0.4)"}}/>
        <div style={{position:"absolute",inset:0,background:"linear-gradient(to bottom,rgba(26,28,23,0.4),rgba(26,28,23,0.92))"}}/>
        <button onClick={onClose} style={{position:"absolute",top:18,left:18,width:32,height:32,borderRadius:8,background:"rgba(26,28,23,0.55)",border:"1px solid rgba(242,239,232,0.09)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(8px)"}}>
          <Ico name="back" size={15} col={C.t2}/>
        </button>
        <div style={{position:"absolute",bottom:16,left:22}}>
          <div style={{fontSize:9,letterSpacing:"0.18em",textTransform:"uppercase",color:C.t3,fontFamily:FM,marginBottom:3}}>{cat?.label} · {STORES.find(s=>s.id===item.store)?.short}</div>
          <h1 style={{fontSize:22,fontWeight:300,fontStyle:"italic",color:C.t1,fontFamily:F,lineHeight:1.1}}>{item.name}</h1>
          <div style={{color:C.t3,fontSize:11,fontFamily:FM,marginTop:2,fontWeight:300}}>{item.brand}</div>
        </div>
      </div>

      <div style={{padding:"14px 18px 100px"}}>
        <div style={{display:"flex",gap:8,marginBottom:13,flexWrap:"wrap"}}>
          <StatusPill u={u}/>
          <div style={{flex:1,minWidth:120,background:"rgba(242,239,232,0.03)",border:"1px solid rgba(242,239,232,0.07)",borderRadius:7,padding:"6px 11px",display:"flex",alignItems:"center",gap:7}}>
            <Ico name="leaf" size={14} col={C.safeCol}/>
            <div>
              <div style={{fontSize:11,fontWeight:500,fontFamily:FM,color:C.safeCol}}>{co2.toFixed(2)} kg CO₂e</div>
              <div style={{fontSize:9,color:C.t3,fontFamily:FM,textTransform:"uppercase",letterSpacing:"0.06em",fontWeight:300}}>om det slängs · ≈{Math.round(co2*4)} km bil</div>
            </div>
          </div>
        </div>

        <GCard style={{padding:"16px",marginBottom:9}}>
          <SL>Kvarvarande mängd</SL>
          {editPct?(
            <div>
              <div style={{display:"flex",gap:4,marginBottom:9}}>
                {[100,75,50,25,10].map(p=>(
                  <button key={p} onClick={()=>{onSetPct(item.id,p);setPctIn(String(p));}} style={{flex:1,padding:"8px 2px",border:`1px solid ${item.pct===p?"rgba(92,122,78,0.5)":"rgba(242,239,232,0.08)"}`,borderRadius:6,background:item.pct===p?"rgba(92,122,78,0.10)":"transparent",color:item.pct===p?C.safeCol:C.t3,fontSize:10,cursor:"pointer",fontFamily:FM,fontWeight:item.pct===p?500:300,transition:"all 0.12s"}}>{p}%</button>
                ))}
              </div>
              <div style={{display:"flex",gap:7}}>
                <input type="number" min={0} max={100} value={pctIn} onChange={e=>setPctIn(e.target.value)}
                  style={{flex:1,padding:"10px 11px",background:"rgba(242,239,232,0.04)",border:"1px solid rgba(242,239,232,0.10)",borderRadius:7,fontSize:13,outline:"none",color:C.t1,fontFamily:FM,fontWeight:300}}/>
                <button onClick={()=>{const v=parseInt(pctIn);if(!isNaN(v))onSetPct(item.id,v);setEditPct(false);}}
                  style={{padding:"10px 14px",background:C.lichen,color:C.paper,border:"none",borderRadius:7,fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:500}}>Spara</button>
              </div>
            </div>
          ):(
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div>
                <div style={{fontSize:24,fontWeight:300,fontFamily:F,fontStyle:"italic",color:C.t1}}>{fmtAmt(item.origAmt,item.pct)}</div>
                <div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:4,fontWeight:300}}>{item.pct<100?`${item.pct}% av ${item.origAmt}`:`Full — ${item.origAmt}`} · ca {Math.round((item.kr||0)*(item.pct/100))} kr</div>
                <div style={{marginTop:9}}><AmtBar pct={item.pct}/></div>
              </div>
              <button onClick={()=>setEditPct(true)} style={{padding:"7px 12px",background:"rgba(242,239,232,0.04)",border:"1px solid rgba(242,239,232,0.08)",borderRadius:7,color:C.t3,fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:300,transition:"all 0.15s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(92,122,78,0.4)";e.currentTarget.style.color=C.safeCol;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(242,239,232,0.08)";e.currentTarget.style.color=C.t3;}}>
                Uppdatera
              </button>
            </div>
          )}
        </GCard>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:9}}>
          {[{l:"Bäst före",v:item.exp,sub:u.label},{l:"Lagrat",v:`${daysAgo(item.added)} dagar`,sub:item.added}].map(c=>(
            <GCard key={c.l} style={{padding:"12px 13px"}}>
              <SL style={{marginBottom:3}}>{c.l}</SL>
              <div style={{fontSize:13,fontFamily:FM,fontWeight:400,color:C.t1}}>{c.v}</div>
              <div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:2,fontWeight:300}}>{c.sub}</div>
            </GCard>
          ))}
        </div>

        {tip&&<div style={{background:C.amberG,border:`1px solid ${C.amber}20`,borderRadius:7,padding:"9px 12px",marginBottom:9,fontSize:11,fontFamily:FM,color:C.amber,lineHeight:1.6,fontWeight:300}}>{tip}</div>}

        <GCard style={{padding:"14px 16px",marginBottom:14}}>
          <SL>Håll maten längre</SL>
          {(PRESERVE[item.cat]||[]).map((t,i)=>(
            <div key={t.m} style={{display:"flex",gap:11,alignItems:"flex-start",padding:"9px 0",borderBottom:i<PRESERVE[item.cat].length-1?"1px solid rgba(242,239,232,0.05)":undefined}}>
              <div style={{width:28,height:28,background:"rgba(92,122,78,0.08)",border:"1px solid rgba(92,122,78,0.14)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <Ico name={t.i} size={13} col={C.safeCol}/>
              </div>
              <div>
                <div style={{fontSize:12,fontWeight:400,fontFamily:FM,color:C.t1,marginBottom:1}}>{t.m}</div>
                <div style={{fontSize:10,color:C.t3,fontFamily:FM,lineHeight:1.5,fontWeight:300}}>{t.d}</div>
              </div>
            </div>
          ))}
        </GCard>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
          <button onClick={()=>onRemove(item.id,false)} style={{padding:"13px",background:C.lichen,border:"none",borderRadius:9,color:C.paper,fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:500,transition:"background 0.15s",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}
            onMouseEnter={e=>e.currentTarget.style.background=C.lichenD}
            onMouseLeave={e=>e.currentTarget.style.background=C.lichen}>
            <Ico name="check" size={14} col={C.paper}/> Använd
          </button>
          <button onClick={()=>onRemove(item.id,true)} style={{padding:"13px",background:"transparent",border:`1px solid ${C.rust}30`,borderRadius:9,color:C.rust,fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:300,transition:"background 0.15s",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}
            onMouseEnter={e=>e.currentTarget.style.background=C.rustG}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <Ico name="trash" size={13} col={C.rust}/> Slängd
          </button>
        </div>
      </div>
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────
export default function App(){
  const [user,setUser]         = useState(null);
  const [items,setItems]       = useState(SEED_ITEMS);
  const [waste,setWaste]       = useState(SEED_WASTE);
  const [view,setView]         = useState("hem");
  const [sf,setSf]             = useState("kyl");
  const [detail,setDetail]     = useState(null);
  const [form,setForm]         = useState({...BLANK});
  const [saved,setSaved]       = useState(false);
  const [scanning,setScanning] = useState(false);
  const [scanDone,setScanDone] = useState(false);
  const [showNotif,setShowNotif]   = useState(false);
  const [showHouse,setShowHouse]   = useState(false);
  const [showConsent,setShowConsent] = useState(false);
  const [dataSharing,setDataSharing] = useState(false);
  const [joinCode,setJoinCode]     = useState("");
  const [joinOk,setJoinOk]         = useState(false);
  const [houseCode]                = useState(genCode);
  const [dataTab,setDataTab]       = useState("oversikt");
  const [profile,setProfile]       = useState({region:"Stockholm",householdSize:"4",ageGroup:"36–45",shoppingFreq:"Varje vecka",store:"ICA"});
  const scanTimer                  = useRef(null);

  const sorted      = [...items].filter(i=>i.store===sf).sort((a,b)=>new Date(a.exp)-new Date(b.exp));
  const urgent      = sorted.filter(i=>daysLeft(i.exp)<=(sf==="frys"?14:3));
  const notifItems  = items.filter(i=>daysLeft(i.exp)<=2&&i.store!=="frys");
  const totalKr     = Math.round(items.reduce((s,i)=>s+(i.kr||0)*(i.pct/100),0));
  const wasteKr     = waste.reduce((s,w)=>s+(w.kr||0),0);
  const wasteCo2    = waste.reduce((s,w)=>s+(w.co2||0),0);
  const savedKrWeek = items.filter(i=>daysAgo(i.added)<=7).reduce((s,i)=>s+(i.kr||0),0);
  const wasteFreq={};
  waste.forEach(w=>{wasteFreq[w.name]=(wasteFreq[w.name]||0)+1;});
  const topWaste=Object.entries(wasteFreq).sort((a,b)=>b[1]-a[1]);

  function setPct(id,val){setItems(p=>p.map(x=>x.id===id?{...x,pct:Math.max(0,Math.min(100,val))}:x));}
  function removeItem(id,asWaste=false){
    const item=items.find(x=>x.id===id);
    if(asWaste&&item){
      const g=estGrams(item.origAmt)*(item.pct/100);
      setWaste(p=>[{id:Date.now(),name:item.name,brand:item.brand,date:todayStr(),origAmt:fmtAmt(item.origAmt,item.pct),kr:Math.round((item.kr||20)*(item.pct/100)),co2:parseFloat(co2For(item.name,g).toFixed(2))},...p]);
    }
    setItems(p=>p.filter(x=>x.id!==id));
    setDetail(null);
  }
  function startScan(){
    setScanning(true);setScanDone(false);
    scanTimer.current=setTimeout(()=>{
      setScanDone(true);
      setForm(f=>({...f,name:"Oatly Havremjölk",brand:"Oatly",cat:"mejeri",origAmt:"1L",exp:dateOffset(18),pct:100,kr:22}));
    },2400);
  }
  function cancelScan(){clearTimeout(scanTimer.current);setScanning(false);setScanDone(false);}
  function saveForm(){
    if(!form.name.trim())return;
    setItems(p=>[...p,{...form,id:Date.now(),added:todayStr(),kr:form.kr||estKr(form.name)}]);
    setForm({...BLANK});setSaved(true);
    setTimeout(()=>{setSaved(false);setView("hem");},900);
  }

  if(!user)return <Login onLogin={(n,r)=>setUser({name:n,role:r})}/>;
  if(detail)return <DetailView item={detail} wasteFreq={wasteFreq} onClose={()=>setDetail(null)} onRemove={removeItem} onSetPct={setPct}/>;

  if(scanning)return(
    <div style={{minHeight:"100vh",background:C.soil,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,maxWidth:430,margin:"0 auto"}}>
      <style>{G}</style>
      {!scanDone?(
        <>
          <div style={{position:"relative",width:200,height:200,marginBottom:26}}>
            {["tl","tr","bl","br"].map(p=>(
              <div key={p} style={{position:"absolute",width:20,height:20,top:p[0]==="t"?0:"auto",bottom:p[0]==="b"?0:"auto",left:p[1]==="l"?0:"auto",right:p[1]==="r"?0:"auto",borderTop:p[0]==="t"?`1px solid ${C.lichen}`:"none",borderBottom:p[0]==="b"?`1px solid ${C.lichen}`:"none",borderLeft:p[1]==="l"?`1px solid ${C.lichen}`:"none",borderRight:p[1]==="r"?`1px solid ${C.lichen}`:"none",opacity:0.6}}/>
            ))}
            <div style={{position:"absolute",left:"5%",right:"5%",height:1,background:`linear-gradient(90deg,transparent,${C.lichenL}90,transparent)`,top:0,animation:"scanBar 1.8s ease-in-out infinite alternate"}}/>
          </div>
          <p style={{color:C.t3,fontSize:9,fontFamily:FM,letterSpacing:"0.18em",textTransform:"uppercase",marginBottom:26,animation:"pulse 2s infinite",fontWeight:300}}>Rikta mot streckkod</p>
          <button onClick={cancelScan} style={{background:"transparent",border:"1px solid rgba(242,239,232,0.08)",color:C.t3,borderRadius:30,padding:"9px 20px",fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:300}}>Avbryt</button>
        </>
      ):(
        <div style={{width:"100%",animation:"scaleIn 0.3s ease"}}>
          <GCard style={{padding:"18px",marginBottom:10,border:"1px solid rgba(92,122,78,0.22)"}}>
            <div style={{fontSize:9,letterSpacing:"0.16em",textTransform:"uppercase",color:C.safeCol,fontFamily:FM,marginBottom:8,fontWeight:500}}>Vara hittad</div>
            <div style={{fontSize:18,color:C.t1,fontFamily:F,fontStyle:"italic",fontWeight:300,marginBottom:2}}>Oatly Havremjölk</div>
            <div style={{fontSize:11,color:C.t3,fontFamily:FM,fontWeight:300}}>Oatly · 1L · Bäst före {dateOffset(18)}</div>
          </GCard>
          <div style={{display:"flex",gap:7}}>
            <button onClick={cancelScan} style={{flex:1,background:"transparent",border:"1px solid rgba(242,239,232,0.07)",color:C.t3,borderRadius:9,padding:"12px",fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:300}}>Avbryt</button>
            <button onClick={()=>{setScanning(false);setScanDone(false);setView("lagg-till");}} style={{flex:2,background:C.lichen,border:"none",color:C.paper,borderRadius:9,padding:"12px",fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:500}}>Lägg till →</button>
          </div>
        </div>
      )}
    </div>
  );

  return(
    <div style={{minHeight:"100vh",background:C.soil,fontFamily:FM,color:C.t1,maxWidth:430,margin:"0 auto",position:"relative"}}>
      <style>{G}</style>

      {showNotif&&(
        <Sheet onClose={()=>setShowNotif(false)} title="Utgår snart">
          {notifItems.length===0
            ?<p style={{color:C.t3,fontFamily:FM,fontSize:12,textAlign:"center",padding:"22px 0",fontWeight:300}}>Inga akuta varor just nu</p>
            :notifItems.map(item=>{
              const u=urgStyle(daysLeft(item.exp),item.store);
              return(
                <div key={item.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"11px 0",borderBottom:"1px solid rgba(242,239,232,0.06)"}}>
                  <div><div style={{fontSize:13,color:C.t1,fontFamily:FM}}>{item.name}</div><div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:2,fontWeight:300}}>{item.brand} · {fmtAmt(item.origAmt,item.pct)} kvar</div></div>
                  <StatusPill u={u} small/>
                </div>
              );
            })
          }
          <button onClick={()=>setShowNotif(false)} style={{marginTop:16,width:"100%",background:C.lichen,color:C.paper,border:"none",borderRadius:30,padding:"12px",fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:500}}>Stäng</button>
        </Sheet>
      )}

      {showHouse&&(
        <Sheet onClose={()=>setShowHouse(false)} title="Ditt hushåll">
          <div style={{background:"rgba(242,239,232,0.03)",border:"1px solid rgba(242,239,232,0.07)",borderRadius:9,padding:"14px",marginBottom:16,textAlign:"center"}}>
            <SL>Hushållskod</SL>
            <div style={{fontSize:28,letterSpacing:"0.22em",fontFamily:FM,fontWeight:300,color:C.safeCol}}>{houseCode}</div>
            <div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:5,fontWeight:300}}>Dela med familj för gemensamt kylskåp</div>
          </div>
          {MEMBERS.map((m,i)=>(
            <div key={m.n} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 0",borderBottom:"1px solid rgba(242,239,232,0.05)"}}>
              <div style={{width:30,height:30,borderRadius:7,background:"rgba(242,239,232,0.04)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:500,color:C.t2,fontFamily:FM}}>{m.n[0]}</div>
              <div style={{flex:1}}><div style={{fontSize:12,color:C.t1,fontFamily:FM}}>{m.n}</div><div style={{fontSize:10,color:C.t3,fontFamily:FM,fontWeight:300}}>{m.role}</div></div>
              <span style={{fontSize:10,color:C.t3,fontFamily:FM,fontWeight:300}}>{m.items} varor</span>
            </div>
          ))}
          <div style={{marginTop:14}}>
            <SL>Gå med i ett hushåll</SL>
            <div style={{display:"flex",gap:7}}>
              <input value={joinCode} onChange={e=>setJoinCode(e.target.value)} placeholder="6-siffrig kod" maxLength={6}
                style={{flex:1,padding:"10px 11px",background:"rgba(242,239,232,0.03)",border:"1px solid rgba(242,239,232,0.09)",borderRadius:7,fontSize:15,letterSpacing:"0.18em",outline:"none",color:C.t1,fontFamily:FM,fontWeight:300}}/>
              <button onClick={()=>{if(joinCode.length===6){setJoinOk(true);setJoinCode("");}}}
                style={{padding:"10px 14px",background:C.lichen,color:C.paper,border:"none",borderRadius:7,fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:500}}>Gå med</button>
            </div>
            {joinOk&&<div style={{fontSize:10,fontFamily:FM,color:C.safeCol,marginTop:6,fontWeight:300}}>Gick med</div>}
          </div>
          <button onClick={()=>setShowHouse(false)} style={{marginTop:12,width:"100%",background:"transparent",border:"1px solid rgba(242,239,232,0.07)",color:C.t3,borderRadius:30,padding:"10px",fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:300}}>Stäng</button>
        </Sheet>
      )}

      {showConsent&&(
        <Sheet onClose={()=>setShowConsent(false)} title="Bidra till förändring">
          <p style={{fontSize:12,fontFamily:FM,color:C.t2,lineHeight:1.8,marginBottom:13,fontWeight:300}}>Skörda kan dela <strong style={{color:C.t1,fontWeight:500}}>anonymiserad, aggregerad data</strong> med aktörer inom livsmedelsbranschen för att minska matsvinnet i Sverige.</p>
          <div style={{background:"rgba(92,122,78,0.07)",border:"1px solid rgba(92,122,78,0.18)",borderRadius:8,padding:"13px",marginBottom:16}}>
            {["Ingen data kopplas till din identitet","Återkalla samtycke när som helst","Bidrar till bättre förpackningsstorlekar","Stöder forskning om matsvinn i Sverige"].map(p=>(
              <div key={p} style={{display:"flex",gap:9,alignItems:"flex-start",marginBottom:7}}>
                <Ico name="check" size={13} col={C.safeCol}/>
                <span style={{fontSize:11,fontFamily:FM,color:C.t2,lineHeight:1.5,fontWeight:300}}>{p}</span>
              </div>
            ))}
          </div>
          <button onClick={()=>{setDataSharing(true);setShowConsent(false);}} style={{width:"100%",background:C.lichen,color:C.paper,border:"none",borderRadius:9,padding:"13px",fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:500,marginBottom:7}}>Ja, jag bidrar anonymt</button>
          <button onClick={()=>setShowConsent(false)} style={{width:"100%",background:"none",border:"1px solid rgba(242,239,232,0.07)",color:C.t3,borderRadius:9,padding:"11px",fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:300}}>Inte nu</button>
        </Sheet>
      )}

      {/* HEADER */}
      <div style={{position:"relative",overflow:"hidden"}}>
        <NatureHero height={150} style={{maxHeight:150}}>
          <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",height:"100%",padding:"0 20px 16px"}}>
            <div>
              <div style={{display:"flex",alignItems:"flex-end",gap:8,marginBottom:3}}>
                <Footprint size={14} col={C.t2}/>
                <span style={{fontSize:9,letterSpacing:"0.24em",textTransform:"uppercase",color:C.t3,fontFamily:FM,fontWeight:400,paddingBottom:1}}>Skörda</span>
              </div>
              <h1 style={{margin:0,fontSize:17,fontWeight:300,color:C.t1,fontFamily:F,fontStyle:"italic",letterSpacing:"-0.2px"}}>Familjen Lindgren</h1>
              {user.role==="child"&&<div style={{fontSize:9,fontFamily:FM,color:C.t3,marginTop:1,fontWeight:300}}>Inloggad som {user.name}</div>}
            </div>
            <div style={{display:"flex",gap:6}}>
              <button onClick={()=>setShowNotif(true)} style={{position:"relative",width:32,height:32,borderRadius:7,border:"1px solid rgba(242,239,232,0.09)",background:"rgba(22,24,18,0.55)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(8px)"}}>
                <Ico name="bell" size={14} col={C.t3}/>
                {notifItems.length>0&&<span style={{position:"absolute",top:6,right:6,width:5,height:5,borderRadius:"50%",background:C.urgentCol,border:`1.5px solid ${C.soil}`}}/>}
              </button>
              <button onClick={()=>setShowHouse(true)} style={{width:32,height:32,borderRadius:7,border:"1px solid rgba(242,239,232,0.09)",background:"rgba(22,24,18,0.55)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(8px)"}}>
                <Ico name="users" size={14} col={C.t3}/>
              </button>
            </div>
          </div>
        </NatureHero>
      </div>

      {urgent.length>0&&(
        <div style={{margin:"0 18px",marginTop:10}}>
          <div style={{background:C.rustG,border:`1px solid ${C.rust}25`,borderRadius:6,padding:"7px 12px",display:"flex",alignItems:"center",gap:7}}>
            <span style={{width:4,height:4,borderRadius:"50%",background:C.urgentCol,flexShrink:0,display:"inline-block",animation:"dotPulse 2s infinite"}}/>
            <span style={{fontSize:11,color:C.urgentCol,fontFamily:FM,fontWeight:300}}>{urgent.length} vara{urgent.length!==1?"r":""} behöver användas snart</span>
          </div>
        </div>
      )}

      <div style={{padding:"0 18px 100px"}}>

        {/* HEM */}
        {view==="hem"&&(
          <div style={{animation:"tabIn 0.2s ease"}}>
            <div style={{display:"flex",gap:5,marginBottom:16,marginTop:14}}>
              {STORES.map(s=>(
                <button key={s.id} onClick={()=>setSf(s.id)} style={{flex:1,padding:"9px 4px",borderRadius:7,border:`1px solid ${sf===s.id?"rgba(92,122,78,0.40)":"rgba(242,239,232,0.07)"}`,background:sf===s.id?"rgba(92,122,78,0.10)":"transparent",color:sf===s.id?C.safeCol:C.t3,fontSize:10,fontFamily:FM,cursor:"pointer",transition:"all 0.15s",fontWeight:sf===s.id?500:300,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                  <Ico name={s.ico} size={15} col={sf===s.id?C.safeCol:C.t3}/>
                  {s.short}
                </button>
              ))}
            </div>
            {sorted.length===0
              ?<div style={{textAlign:"center",padding:"56px 0",color:C.t3}}><div style={{marginBottom:14,display:"flex",justifyContent:"center",opacity:0.3}}><Footprint size={28} col={C.t3}/></div><div style={{fontSize:12,fontFamily:FM,fontWeight:300}}>Kylskåpet är tomt</div></div>
              :sorted.map((item,i)=><ItemRow key={item.id} item={item} wasteFreq={wasteFreq} onClick={()=>setDetail(item)} index={i}/>)
            }
          </div>
        )}

        {/* LÄGG TILL */}
        {view==="lagg-till"&&(
          <div style={{animation:"tabIn 0.2s ease",paddingTop:14}}>
            {saved&&<div style={{background:"rgba(92,122,78,0.09)",border:"1px solid rgba(92,122,78,0.22)",borderRadius:7,padding:"10px",marginBottom:11,fontSize:11,fontFamily:FM,color:C.safeCol,textAlign:"center",animation:"scaleIn 0.3s ease",fontWeight:400}}>Sparad</div>}
            <div style={{display:"flex",justifyContent:"flex-end",marginBottom:13}}>
              <button onClick={startScan} style={{display:"flex",alignItems:"center",gap:6,background:"transparent",border:"1px solid rgba(242,239,232,0.09)",borderRadius:30,padding:"6px 13px",fontSize:10,color:C.t3,cursor:"pointer",fontFamily:FM,fontWeight:300,transition:"all 0.15s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(92,122,78,0.35)";e.currentTarget.style.color=C.safeCol;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(242,239,232,0.09)";e.currentTarget.style.color=C.t3;}}>
                <Ico name="scan" size={13} col="currentColor"/> Skanna streckkod
              </button>
            </div>

            {[{label:"Namn",key:"name",ph:"t.ex. Kycklingfilé"},{label:"Varumärke",key:"brand",ph:"t.ex. Arla, Scan, Oatly…"},{label:"Mängd (original)",key:"origAmt",ph:"t.ex. 400g, 1L, 3 st"}].map(f=>(
              <Field key={f.key} label={f.label}>
                <TextInput value={form[f.key]} onChange={e=>setForm(x=>({...x,[f.key]:e.target.value}))} placeholder={f.ph}/>
              </Field>
            ))}

            <Field label="Kvar i förpackningen">
              <div style={{display:"flex",gap:5}}>
                {[100,75,50,25].map(p=>(
                  <button key={p} onClick={()=>setForm(x=>({...x,pct:p}))} style={{flex:1,padding:"10px 2px",border:`1px solid ${form.pct===p?"rgba(92,122,78,0.45)":"rgba(242,239,232,0.08)"}`,borderRadius:7,background:form.pct===p?"rgba(92,122,78,0.09)":"transparent",color:form.pct===p?C.safeCol:C.t3,fontSize:11,cursor:"pointer",fontFamily:FM,fontWeight:form.pct===p?500:300,transition:"all 0.12s"}}>
                    {p===100?"Full":p+"%"}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Kategori">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
                {CATS.map(c=>(
                  <button key={c.id} onClick={()=>setForm(x=>({...x,cat:c.id}))} style={{padding:"10px 11px",border:`1px solid ${form.cat===c.id?"rgba(92,122,78,0.45)":"rgba(242,239,232,0.07)"}`,borderRadius:8,background:form.cat===c.id?"rgba(92,122,78,0.09)":"transparent",color:form.cat===c.id?C.safeCol:C.t2,fontSize:12,cursor:"pointer",fontFamily:FM,fontWeight:form.cat===c.id?500:300,transition:"all 0.12s",display:"flex",alignItems:"center",gap:8}}>
                    <Ico name={c.ico} size={14} col={form.cat===c.id?C.safeCol:C.t3}/><span>{c.label}</span>
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Förvaring">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:5}}>
                {STORES.map(s=>(
                  <button key={s.id} onClick={()=>setForm(x=>({...x,store:s.id}))} style={{padding:"10px 4px",border:`1px solid ${form.store===s.id?"rgba(92,122,78,0.45)":"rgba(242,239,232,0.07)"}`,borderRadius:8,background:form.store===s.id?"rgba(92,122,78,0.09)":"transparent",color:form.store===s.id?C.safeCol:C.t3,fontSize:10,cursor:"pointer",fontFamily:FM,fontWeight:form.store===s.id?500:300,transition:"all 0.12s",display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                    <Ico name={s.ico} size={15} col={form.store===s.id?C.safeCol:C.t3}/><span>{s.short}</span>
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Bäst före">
              <input type="date" value={form.exp} onChange={e=>setForm(x=>({...x,exp:e.target.value}))}
                style={{width:"100%",padding:"11px 13px",background:"rgba(242,239,232,0.03)",border:"1px solid rgba(242,239,232,0.09)",borderRadius:8,fontSize:13,fontFamily:FM,color:C.t1,outline:"none",fontWeight:300}}/>
            </Field>

            <div style={{marginBottom:20}}>
              <SL>Anteckning (valfritt)</SL>
              <TextInput value={form.note||""} onChange={e=>setForm(x=>({...x,note:e.target.value}))} placeholder="Öppnad idag, fryst direkt…"/>
            </div>

            <button onClick={saveForm} style={{width:"100%",background:C.lichen,color:C.paper,border:"none",borderRadius:9,padding:"14px",fontSize:13,cursor:"pointer",fontFamily:FM,fontWeight:500,transition:"background 0.15s"}}
              onMouseEnter={e=>e.currentTarget.style.background=C.lichenD}
              onMouseLeave={e=>e.currentTarget.style.background=C.lichen}>
              Spara vara
            </button>
          </div>
        )}

        {/* DATA */}
        {view==="data"&&(
          <div style={{animation:"tabIn 0.2s ease",paddingTop:14}}>
            <div style={{display:"flex",gap:4,marginBottom:16,overflowX:"auto",paddingBottom:2}}>
              {[{id:"oversikt",l:"Översikt"},{id:"co2",l:"CO₂"},{id:"tips",l:"Förvaring"},{id:"familj",l:"Familj"},{id:"din_data",l:"Profil"}].map(t=>(
                <button key={t.id} onClick={()=>setDataTab(t.id)} style={{padding:"5px 12px",borderRadius:20,border:`1px solid ${dataTab===t.id?"rgba(92,122,78,0.4)":"rgba(242,239,232,0.07)"}`,background:dataTab===t.id?"rgba(92,122,78,0.09)":"transparent",color:dataTab===t.id?C.safeCol:C.t3,fontSize:10,fontFamily:FM,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0,fontWeight:dataTab===t.id?500:300,transition:"all 0.12s"}}>{t.l}</button>
              ))}
            </div>

            {dataTab==="oversikt"&&(
              <div style={{animation:"tabIn 0.18s ease"}}>
                <div style={{display:"flex",gap:13,marginBottom:18,alignItems:"center"}}>
                  <Donut size={96} thick={8} segments={[{v:totalKr,c:C.safeCol},{v:wasteKr,c:C.urgentCol},{v:savedKrWeek,c:C.warnCol}]} label={`${totalKr}kr`} sub="hemma"/>
                  <div style={{flex:1}}>
                    {[{l:"Mat hemma",v:`${totalKr} kr`,c:C.safeCol},{l:"Slängt (30d)",v:`${wasteKr} kr`,c:C.urgentCol},{l:"Räddad (v)",v:`${savedKrWeek} kr`,c:C.warnCol}].map(row=>(
                      <div key={row.l} style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
                        <span style={{width:5,height:5,borderRadius:"50%",background:row.c,flexShrink:0,display:"inline-block"}}/>
                        <span style={{fontSize:11,fontFamily:FM,flex:1,color:C.t3,fontWeight:300}}>{row.l}</span>
                        <span style={{fontSize:12,fontFamily:FM,fontWeight:400,color:C.t1}}>{row.v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{height:1,background:"rgba(242,239,232,0.05)",marginBottom:14}}/>
                <SL>Vad slängs mest</SL>
                {topWaste.slice(0,5).map(([name,count],i)=>(
                  <HBar key={name} label={name} v={count} max={topWaste[0]?.[1]||1} col={[C.urgentCol,C.warnCol,C.lichenL,C.safeCol,C.slate][i]} suffix=" ggr"/>
                ))}
                {topWaste[0]&&<div style={{background:C.amberG,border:`1px solid ${C.amber}18`,borderRadius:7,padding:"9px 12px",marginTop:11,fontSize:11,fontFamily:FM,color:C.amber,lineHeight:1.6,fontWeight:300}}>{pkgTip(topWaste[0][0],topWaste[0][1])||`Ni slänger ${topWaste[0][0].toLowerCase()} regelbundet.`}</div>}
              </div>
            )}

            {dataTab==="co2"&&(
              <div style={{animation:"tabIn 0.18s ease"}}>
                <div style={{position:"relative",borderRadius:10,overflow:"hidden",marginBottom:14}}>
                  <img src={NATURE_IMG} alt="" style={{width:"100%",height:120,objectFit:"cover",filter:"saturate(0.45) brightness(0.35)"}}/>
                  <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(26,28,23,0.85),rgba(26,28,23,0.45))"}}>
                    <div style={{padding:"18px"}}>
                      <SL>Svinn senaste månaden</SL>
                      <div style={{fontSize:34,fontFamily:F,fontStyle:"italic",fontWeight:300,color:C.t1}}>{wasteCo2.toFixed(1)} <span style={{fontSize:15,color:C.t2}}>kg CO₂e</span></div>
                      <div style={{display:"flex",gap:18,marginTop:7}}>
                        <div><span style={{fontSize:13,fontFamily:FM,fontWeight:400,color:C.t1}}>{Math.round(wasteCo2*4)} km</span><span style={{fontSize:9,color:C.t3,fontFamily:FM,fontWeight:300,marginLeft:5}}>bilkörning</span></div>
                        <div><span style={{fontSize:13,fontFamily:FM,fontWeight:400,color:C.t1}}>{Math.round(wasteCo2*2.5)} h</span><span style={{fontSize:9,color:C.t3,fontFamily:FM,fontWeight:300,marginLeft:5}}>kortflyg</span></div>
                      </div>
                    </div>
                  </div>
                </div>
                <SL>CO₂-avtryck per mattyp</SL>
                {[{l:"Nötkött",v:27,c:C.urgentCol},{l:"Lamm",v:24,c:"#C4804A"},{l:"Köttfärs",v:15,c:C.warnCol},{l:"Kyckling",v:6.9,c:"#7A7A4E"},{l:"Ost",v:8,c:C.slate},{l:"Lax",v:5,c:C.slate},{l:"Mjölk/grädde",v:3.2,c:C.safeCol},{l:"Grönsaker",v:2,c:C.lichenL}].map(row=>(
                  <HBar key={row.l} label={row.l} v={row.v} max={27} col={row.c} suffix=" kg CO₂e/kg"/>
                ))}
              </div>
            )}

            {dataTab==="tips"&&(
              <div style={{animation:"tabIn 0.18s ease"}}>
                <p style={{margin:"0 0 13px",fontSize:11,fontFamily:FM,color:C.t3,lineHeight:1.7,fontWeight:300}}>Rätt förvaring kan dubbla matens hållbarhet.</p>
                {STORAGE_TIPS.map((tip,i)=>(
                  <GCard key={tip.food} style={{padding:"12px 14px",marginBottom:6,animation:`fadeUp 0.25s ease ${i*0.04}s both`}}>
                    <div style={{display:"flex",alignItems:"flex-start",gap:11}}>
                      <div style={{width:30,height:30,background:"rgba(92,122,78,0.08)",border:"1px solid rgba(92,122,78,0.13)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        <Ico name="leaf" size={13} col={C.safeCol}/>
                      </div>
                      <div>
                        <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:2}}>
                          <span style={{fontSize:12,fontWeight:500,color:C.t1,fontFamily:FM}}>{tip.food}</span>
                          {tip.badge&&<span style={{fontSize:8,fontFamily:FM,fontWeight:600,background:C.rustG,color:C.rust,borderRadius:2,padding:"1px 5px",letterSpacing:"0.08em"}}>{tip.badge}</span>}
                        </div>
                        <div style={{fontSize:11,color:C.t3,fontFamily:FM,lineHeight:1.6,fontWeight:300}}>{tip.tip}</div>
                      </div>
                    </div>
                  </GCard>
                ))}
              </div>
            )}

            {dataTab==="familj"&&(
              <div style={{animation:"tabIn 0.18s ease"}}>
                <div style={{display:"flex",gap:13,marginBottom:16,alignItems:"center"}}>
                  <Donut size={96} thick={8} segments={MEMBERS.map((m,i)=>({v:m.items,c:[C.slate,C.safeCol,C.warnCol][i]}))} label={items.length} sub="varor"/>
                  <div style={{flex:1}}>
                    {MEMBERS.map((m,i)=>(
                      <div key={m.n} style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
                        <span style={{width:5,height:5,borderRadius:"50%",background:[C.slate,C.safeCol,C.warnCol][i],flexShrink:0,display:"inline-block"}}/>
                        <span style={{fontSize:11,fontFamily:FM,flex:1,color:C.t2,fontWeight:300}}>{m.n}</span>
                        <span style={{fontSize:12,fontFamily:FM,fontWeight:400,color:C.t1}}>{m.items}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{height:1,background:"rgba(242,239,232,0.05)",marginBottom:13}}/>
                <SL>Svinnmönster</SL>
                {topWaste.map(([name,count])=>(
                  <div key={name} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(242,239,232,0.05)"}}>
                    <div><div style={{fontSize:12,fontWeight:400,color:C.t1,fontFamily:FM}}>{name}</div><div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:1,fontWeight:300}}>{count} gång{count>1?"er":""} senaste månaden</div></div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:11,color:C.urgentCol,fontFamily:FM,fontWeight:300}}>−{SEED_WASTE.find(w=>w.name===name)?.kr||15} kr</div>
                      <div style={{fontSize:10,color:C.t3,fontFamily:FM,fontWeight:300}}>{(SEED_WASTE.find(w=>w.name===name)?.co2||0).toFixed(2)} kg CO₂</div>
                    </div>
                  </div>
                ))}
                {!dataSharing
                  ?<div style={{marginTop:13,background:"rgba(242,239,232,0.02)",border:"1px solid rgba(242,239,232,0.07)",borderRadius:8,padding:"12px"}}><div style={{fontSize:11,fontFamily:FM,color:C.t2,lineHeight:1.7,marginBottom:9,fontWeight:300}}>Dela anonymiserade svinnmönster för att minska matsvinnet i Sverige.</div><button onClick={()=>setShowConsent(true)} style={{background:"transparent",border:"1px solid rgba(242,239,232,0.09)",color:C.t3,borderRadius:6,padding:"6px 12px",fontSize:10,cursor:"pointer",fontFamily:FM,fontWeight:300}}>Läs mer →</button></div>
                  :<div style={{marginTop:13,background:"rgba(92,122,78,0.06)",border:"1px solid rgba(92,122,78,0.18)",borderRadius:8,padding:"10px",fontSize:11,fontFamily:FM,color:C.safeCol,fontWeight:300}}>Du delar anonymiserade data. Tack.</div>
                }
              </div>
            )}

            {dataTab==="din_data"&&(
              <div style={{animation:"tabIn 0.18s ease"}}>
                <p style={{margin:"0 0 14px",fontSize:11,fontFamily:FM,color:C.t3,lineHeight:1.7,fontWeight:300}}>Din profil förbättrar råden du får.</p>
                {[
                  {label:"Region",key:"region",opts:["Stockholm","Göteborg","Malmö","Uppsala","Linköping","Örebro","Annan ort"]},
                  {label:"Hushållsstorlek",key:"householdSize",opts:["1","2","3","4","5","6+"]},
                  {label:"Åldersgrupp",key:"ageGroup",opts:["Under 25","25–35","36–45","46–55","56+"]},
                  {label:"Handlar hur ofta?",key:"shoppingFreq",opts:["Varje dag","Flera ggr/v","Varje vecka","Varannan v","Sällan"]},
                  {label:"Favoritbutik",key:"store",opts:["ICA","Coop","Lidl","Hemköp","Willys","MatHem"]},
                ].map(field=>(
                  <div key={field.key} style={{marginBottom:14}}>
                    <SL>{field.label}</SL>
                    <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                      {field.opts.map(opt=>(
                        <button key={opt} onClick={()=>setProfile(p=>({...p,[field.key]:opt}))}
                          style={{padding:"5px 11px",borderRadius:18,border:`1px solid ${profile[field.key]===opt?"rgba(92,122,78,0.40)":"rgba(242,239,232,0.07)"}`,background:profile[field.key]===opt?"rgba(92,122,78,0.09)":"transparent",color:profile[field.key]===opt?C.safeCol:C.t3,fontSize:11,fontFamily:FM,cursor:"pointer",transition:"all 0.12s",fontWeight:profile[field.key]===opt?500:300}}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFIL */}
        {view==="profil"&&(
          <div style={{animation:"tabIn 0.2s ease",paddingTop:14}}>
            <div style={{position:"relative",borderRadius:10,overflow:"hidden",marginBottom:9}}>
              <img src={NATURE_IMG2} alt="" style={{width:"100%",height:100,objectFit:"cover",filter:"saturate(0.45) brightness(0.3)"}}/>
              <div style={{position:"absolute",inset:0,padding:"14px 16px",display:"flex",flexDirection:"column",justifyContent:"flex-end"}}>
                <div style={{display:"flex",alignItems:"center",gap:11}}>
                  <div style={{width:40,height:40,borderRadius:9,background:"rgba(92,122,78,0.18)",border:"1px solid rgba(92,122,78,0.28)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontFamily:FM,fontWeight:400,color:C.t1}}>{user.name[0]}</div>
                  <div>
                    <div style={{fontSize:15,fontWeight:300,fontFamily:F,fontStyle:"italic",color:C.t1}}>{user.name} Lindgren</div>
                    <div style={{fontSize:9,fontFamily:FM,color:C.t3,marginTop:1,display:"flex",alignItems:"center",gap:5,fontWeight:300}}>
                      <span style={{background:"rgba(242,239,232,0.05)",border:"1px solid rgba(242,239,232,0.09)",color:C.t3,borderRadius:2,padding:"1px 5px",fontSize:8,letterSpacing:"0.07em",textTransform:"uppercase"}}>E-post</span>
                      <span>{profile.region} · {profile.householdSize} pers</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <GCard style={{padding:"13px 16px",marginBottom:8,display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:32,height:32,borderRadius:7,background:C.amberG,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <Ico name="fire" size={15} col={C.warnCol}/>
              </div>
              <div>
                <div style={{fontSize:18,fontWeight:300,fontFamily:F,fontStyle:"italic",color:C.t1}}>5 dagar</div>
                <div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:1,fontWeight:300}}>utan matsvinn i rad</div>
              </div>
            </GCard>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:9}}>
              {[
                {l:"Mat hemma",v:`${totalKr} kr`,sub:`${items.length} varor`,c:C.safeCol},
                {l:"Räddad (7d)",v:`${savedKrWeek} kr`,sub:`${items.filter(i=>daysAgo(i.added)<=7).length} varor`,c:C.slate},
                {l:"Slängt (30d)",v:`${wasteKr} kr`,sub:`${waste.length} varor`,c:C.urgentCol},
                {l:"CO₂ slängt",v:`${wasteCo2.toFixed(1)} kg`,sub:"CO₂-ekviv.",c:C.lichenL},
              ].map(card=>(
                <GCard key={card.l} style={{padding:"12px 13px"}}>
                  <SL style={{marginBottom:2}}>{card.l}</SL>
                  <div style={{fontSize:17,fontWeight:300,fontFamily:F,fontStyle:"italic",color:card.c}}>{card.v}</div>
                  <div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:1,fontWeight:300}}>{card.sub}</div>
                </GCard>
              ))}
            </div>

            <GCard style={{padding:"13px 15px",marginBottom:9}}>
              <SL>Familjen Lindgren · {MEMBERS.length} medlemmar</SL>
              {MEMBERS.map((m,i)=>(
                <div key={m.n} style={{display:"flex",alignItems:"center",gap:9,padding:"7px 0",borderBottom:i<MEMBERS.length-1?"1px solid rgba(242,239,232,0.05)":undefined}}>
                  <div style={{width:28,height:28,borderRadius:6,background:"rgba(242,239,232,0.04)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:500,color:C.t2,fontFamily:FM}}>{m.n[0]}</div>
                  <div style={{flex:1}}><div style={{fontSize:12,fontFamily:FM,color:C.t1,fontWeight:400}}>{m.n}</div><div style={{fontSize:9,color:C.t3,fontFamily:FM,fontWeight:300}}>{m.role}</div></div>
                  <span style={{fontSize:10,color:C.t3,fontFamily:FM,fontWeight:300}}>{m.items} varor</span>
                </div>
              ))}
              <button onClick={()=>setShowHouse(true)} style={{marginTop:9,width:"100%",background:"transparent",border:"1px solid rgba(242,239,232,0.07)",color:C.t3,borderRadius:6,padding:"8px",fontSize:10,cursor:"pointer",fontFamily:FM,fontWeight:300,transition:"border-color 0.14s"}}
                onMouseEnter={e=>e.currentTarget.style.borderColor="rgba(242,239,232,0.13)"}
                onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(242,239,232,0.07)"}>Hantera hushåll</button>
            </GCard>

            <SL style={{marginTop:13}}>Svinnhistorik</SL>
            {waste.map(w=>(
              <div key={w.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(242,239,232,0.05)"}}>
                <div><div style={{fontSize:12,color:C.t1,fontFamily:FM,fontWeight:400}}>{w.name} <span style={{fontSize:10,color:C.t3,fontWeight:300}}>{w.brand}</span></div><div style={{fontSize:10,color:C.t3,fontFamily:FM,marginTop:1,fontWeight:300}}>{w.origAmt} · {w.date}</div></div>
                <div style={{textAlign:"right"}}><div style={{fontSize:11,color:C.urgentCol,fontFamily:FM,fontWeight:300}}>−{w.kr} kr</div><div style={{fontSize:10,color:C.t3,fontFamily:FM,fontWeight:300}}>{(w.co2||0).toFixed(2)} kg CO₂</div></div>
              </div>
            ))}

            <button onClick={()=>setUser(null)} style={{marginTop:18,width:"100%",background:"transparent",border:"1px solid rgba(242,239,232,0.06)",color:C.t3,borderRadius:30,padding:"10px",fontSize:10,cursor:"pointer",fontFamily:FM,fontWeight:300,letterSpacing:"0.06em",textTransform:"uppercase",transition:"border-color 0.14s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor="rgba(242,239,232,0.12)"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(242,239,232,0.06)"}>Logga ut</button>
          </div>
        )}
      </div>
      <NavBar active={view} setActive={setView} notifCount={notifItems.length}/>
    </div>
  );
}
