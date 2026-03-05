import { useState, useMemo } from "react";

// ═══════════════════════════════════════
// UNIFIED DESIGN SYSTEM
// ═══════════════════════════════════════
const C = {
  bg: "#06090f", surface: "#0d1320", surfaceLight: "#141d2f", surfaceHover: "#1a253a",
  border: "#1e2d4a", accent: "#4f8ff7", accentGlow: "rgba(79,143,247,0.12)",
  green: "#34d399", greenGlow: "rgba(52,211,153,0.10)", orange: "#f59e0b",
  orangeGlow: "rgba(245,158,11,0.10)", red: "#ef4444", redGlow: "rgba(239,68,68,0.10)",
  pink: "#a855f7", pinkGlow: "rgba(168,85,247,0.10)", cyan: "#22d3ee",
  text: "#e2e8f0", muted: "#94a3b8", dim: "#4b5f82",
};
const F = "'JetBrains Mono', monospace";

// ── Shared SVG Primitives ──
const SvgBox = ({ x, y, w, h, label, sub, color, icon, dashed }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={C.surface} stroke={color} strokeWidth="1.5" strokeDasharray={dashed ? "5,4" : "none"} />
    <rect x={x} y={y} width={w} height={h} rx="8" fill={color} opacity="0.06" />
    {icon && <text x={x+w/2} y={y+(sub?20:24)} textAnchor="middle" fontSize="14">{icon}</text>}
    <text x={x+w/2} y={y+(icon?(sub?36:38):(sub?h/2-2:h/2+5))} textAnchor="middle" fill={C.text} fontSize="11" fontWeight="600" fontFamily={F}>{label}</text>
    {sub && <text x={x+w/2} y={y+(icon?49:h/2+12)} textAnchor="middle" fill={C.dim} fontSize="8" fontFamily={F}>{sub}</text>}
  </g>
);
const SvgArrow = ({ x1, y1, x2, y2, color=C.accent, dashed, label, labelY=-8 }) => {
  const a = Math.atan2(y2-y1, x2-x1);
  return (<g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.5" strokeDasharray={dashed?"5,3":"none"} />
    <polygon points={`${x2},${y2} ${x2-7*Math.cos(a-0.4)},${y2-7*Math.sin(a-0.4)} ${x2-7*Math.cos(a+0.4)},${y2-7*Math.sin(a+0.4)}`} fill={color} />
    {label && <text x={(x1+x2)/2} y={(y1+y2)/2+labelY} textAnchor="middle" fill={color} fontSize="9" fontFamily={F}>{label}</text>}
  </g>);
};
const Badge = ({ x, y, text, color=C.accent }) => (
  <g><circle cx={x} cy={y} r="9" fill={color} opacity="0.15" /><circle cx={x} cy={y} r="9" fill="none" stroke={color} strokeWidth="1.2" /><text x={x} y={y+3.5} textAnchor="middle" fill={color} fontSize="9" fontWeight="700" fontFamily={F}>{text}</text></g>
);
const Path = ({ d, color, width=2.5, dash, opacity=1 }) => <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} opacity={opacity} />;
const Lbl = ({ x, y, text, color=C.muted, size=11, anchor="middle" }) => <text x={x} y={y} fill={color} fontSize={size} fontFamily={F} textAnchor={anchor}>{text}</text>;

// ── Math helpers ──
function stableSwapY(x, A, D) {
  const Ann = A*4; const c = (D*D*D)/(4*x*Ann+1e-18); const b = x + D/Ann;
  let y = D;
  for (let i=0;i<64;i++) { const yP=y; y=(y*y+c)/(2*y+b-D); if(Math.abs(y-yP)<0.001) break; }
  return y;
}
function sigmoidMap(vol, vMid, aMin, aMax, k=0.06) { return aMin + (aMax-aMin)/(1+Math.exp(k*(vol-vMid))); }

// ═══════════════════════════════════════
// CATEGORY 1: V4 ARCHITECTURE
// ═══════════════════════════════════════
const NormalSwapDiagram = () => (
  <svg viewBox="0 0 720 400" style={{width:"100%"}}>
    <text x="360" y="26" textAnchor="middle" fill={C.text} fontSize="15" fontWeight="700" fontFamily={F}>Standard Uniswap V4 Swap Flow</text>
    <text x="360" y="42" textAnchor="middle" fill={C.dim} fontSize="9" fontFamily={F}>Built-in Concentrated Liquidity engine handles all pricing</text>
    <SvgBox x={15} y={65} w={105} h={52} label="User" sub="1000 USDC" color={C.green} icon="👤" />
    <Badge x={162} y={78} text="1" color={C.green} /><SvgArrow x1={120} y1={91} x2={195} y2={91} color={C.green} label="swap()" />
    <SvgBox x={195} y={65} w={115} h={52} label="Swap Router" sub="periphery" color={C.accent} icon="🔀" />
    <Badge x={352} y={78} text="2" color={C.accent} /><SvgArrow x1={310} y1={91} x2={398} y2={91} color={C.accent} label="unlock()" />
    <rect x={398} y={52} width={305} height={330} rx="12" fill={C.surface} stroke={C.border} strokeWidth="1.5" /><rect x={398} y={52} width={305} height={330} rx="12" fill={C.accent} opacity="0.02" />
    <text x={550} y={72} textAnchor="middle" fill={C.accent} fontSize="12" fontWeight="700" fontFamily={F}>PoolManager (Singleton)</text>
    <Badge x={375} y={135} text="3" color={C.orange} /><SvgArrow x1={398} y1={135} x2={310} y2={135} color={C.orange} dashed label="unlockCallback" />
    <Badge x={375} y={168} text="4" color={C.accent} /><SvgArrow x1={310} y1={168} x2={398} y2={168} color={C.accent} label=".swap(key, params)" />
    <SvgBox x={420} y={100} w={260} h={55} label="Concentrated Liquidity" sub="tick-range x·y=k math computes output" color={C.pink} icon="📐" />
    <rect x={420} y={185} width={260} height={72} rx="6" fill={C.surfaceLight} stroke={C.border} strokeWidth="1" />
    <text x={550} y={202} textAnchor="middle" fill={C.orange} fontSize="10" fontWeight="600" fontFamily={F}>Delta Ledger (transient storage)</text>
    <text x={435} y={220} fill={C.muted} fontSize="9" fontFamily={F}>Router USDC: -1000</text>
    <text x={435} y={234} fill={C.muted} fontSize="9" fontFamily={F}>Router ETH:  +0.45</text>
    <text x={435} y={248} fill={C.green} fontSize="9" fontFamily={F}>NET: 0 ✓</text>
    <Badge x={375} y={285} text="5" color={C.green} /><SvgArrow x1={310} y1={278} x2={398} y2={278} color={C.green} label="settle(USDC)" />
    <SvgArrow x1={398} y1={298} x2={310} y2={298} color={C.green} label="take(ETH)" />
    <Badge x={162} y={300} text="6" color={C.green} /><SvgArrow x1={195} y1={300} x2={120} y2={300} color={C.green} label="0.45 ETH" />
    <rect x={420} y={315} width={260} height={42} rx="6" fill={C.greenGlow} stroke={C.green} strokeWidth="1" />
    <text x={550} y={334} textAnchor="middle" fill={C.green} fontSize="10" fontWeight="700" fontFamily={F}>✓ ALL DELTAS = 0</text>
    <text x={550} y={348} textAnchor="middle" fill={C.dim} fontSize="8" fontFamily={F}>Transaction succeeds</text>
  </svg>
);

const HookSwapDiagram = () => (
  <svg viewBox="0 0 720 570" style={{width:"100%"}}>
    <text x="360" y="24" textAnchor="middle" fill={C.text} fontSize="15" fontWeight="700" fontFamily={F}>StableSwap Hook — Dynamic A Driven by Volume</text>
    <text x="360" y="40" textAnchor="middle" fill={C.dim} fontSize="9" fontFamily={F}>Hook bypasses CL, prices via Curve-style invariant with volume-adaptive amplification</text>
    <SvgBox x={15} y={60} w={105} h={52} label="User" sub="1000 USDC" color={C.green} icon="👤" />
    <Badge x={155} y={73} text="1" color={C.green} /><SvgArrow x1={120} y1={86} x2={188} y2={86} color={C.green} label="swap()" />
    <SvgBox x={188} y={60} w={115} h={52} label="Swap Router" sub="periphery" color={C.accent} icon="🔀" />
    <Badge x={345} y={73} text="2" color={C.accent} /><SvgArrow x1={303} y1={86} x2={378} y2={86} color={C.accent} label="unlock()" />
    <rect x={378} y={48} width={330} height={510} rx="12" fill={C.surface} stroke={C.border} strokeWidth="1.5" /><rect x={378} y={48} width={330} height={510} rx="12" fill={C.accent} opacity="0.02" />
    <text x={543} y={68} textAnchor="middle" fill={C.accent} fontSize="12" fontWeight="700" fontFamily={F}>PoolManager (Singleton)</text>
    <Badge x={355} y={130} text="3" color={C.orange} /><SvgArrow x1={378} y1={130} x2={303} y2={130} color={C.orange} dashed label="unlockCallback" />
    <Badge x={355} y={160} text="4" color={C.accent} /><SvgArrow x1={303} y1={160} x2={378} y2={160} color={C.accent} label=".swap(key, params)" />
    <text x={543} y={95} textAnchor="middle" fill={C.pink} fontSize="10" fontWeight="600" fontFamily={F}>5. Calls beforeSwap →</text>
    <rect x={396} y={102} width={295} height={195} rx="10" fill={C.surfaceLight} stroke={C.pink} strokeWidth="1.5" strokeDasharray="5,4" />
    <text x={543} y={120} textAnchor="middle" fill={C.pink} fontSize="11" fontWeight="700" fontFamily={F}>Your StableSwap Hook</text>
    <SvgBox x={408} y={130} w={130} h={40} label="Volume EWMA" sub="read fast+slow avg" color={C.orange} icon="📊" />
    <SvgBox x={550} y={130} w={130} h={40} label="IACalculator" sub="sigmoid or PID" color={C.cyan} icon="🎛️" />
    <SvgBox x={408} y={180} w={130} h={40} label="StableSwap Solver" sub="Newton getY(A,x)" color={C.accent} icon="📐" />
    <SvgBox x={550} y={180} w={130} h={40} label="Fee Controller" sub="PD: base+Kp·P+Kd·D" color={C.green} icon="💰" />
    <SvgBox x={408} y={230} w={272} h={35} label="Return BeforeSwapDelta → CL SKIPPED entirely" color={C.pink} icon="⚡" />
    <rect x={396} y={280} width={295} height={25} rx="4" fill={C.pinkGlow} stroke={C.pink} strokeWidth="0.8" />
    <text x={543} y={297} textAnchor="middle" fill={C.pink} fontSize="9" fontWeight="600" fontFamily={F}>7. PoolManager sees 0 remaining → skips CL math</text>
    <SvgBox x={396} y={315} w={295} h={40} label="afterSwap → record volume" sub="Update EWMA for next swap" color={C.orange} icon="📝" />
    <rect x={396} y={370} width={295} height={65} rx="6" fill={C.surfaceLight} stroke={C.border} strokeWidth="1" />
    <text x={543} y={388} textAnchor="middle" fill={C.orange} fontSize="10" fontWeight="600" fontFamily={F}>Delta Ledger (transient)</text>
    <text x={410} y={406} fill={C.muted} fontSize="9" fontFamily={F}>Router: -1000 USDC, +output ETH</text>
    <text x={410} y={420} fill={C.muted} fontSize="9" fontFamily={F}>Hook:   +1000 USDC, -output ETH</text>
    <Badge x={355} y={465} text="8" color={C.green} /><SvgArrow x1={303} y1={458} x2={378} y2={458} color={C.green} label="settle(USDC)" />
    <SvgArrow x1={378} y1={478} x2={303} y2={478} color={C.green} label="take(ETH)" />
    <Badge x={155} y={478} text="9" color={C.green} /><SvgArrow x1={188} y1={478} x2={120} y2={478} color={C.green} label="output ETH" />
    <rect x={396} y={495} width={295} height={42} rx="6" fill={C.greenGlow} stroke={C.green} strokeWidth="1" />
    <text x={543} y={514} textAnchor="middle" fill={C.green} fontSize="10" fontWeight="700" fontFamily={F}>✓ ALL DELTAS = 0</text>
    <text x={543} y={528} textAnchor="middle" fill={C.dim} fontSize="8" fontFamily={F}>PoolManager doesn't validate pricing — only settlement</text>
  </svg>
);

const CurveMorphDiagram = () => (
  <svg viewBox="0 0 720 370" style={{width:"100%"}}>
    <text x="360" y="22" textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily={F}>How the A Parameter Morphs the Curve</text>
    {[{x:20,color:C.green,a:"A ≈ 1000",vol:"Low Volume",shape:"Near Constant Sum",path:"M55,120 Q58,125 62,145 L170,272 Q178,285 195,295",note:"Traders: great execution",note2:"LPs more exposed"},
      {x:255,color:C.orange,a:"A ≈ 50",vol:"Mid Volume",shape:"Balanced blend",path:"M290,118 Q295,140 310,185 Q330,240 360,268 Q390,285 430,295",note:"Balanced tradeoff",note2:"Moderate slippage"},
      {x:490,color:C.red,a:"A ≈ 1",vol:"High Volume",shape:"Near Constant Product (xy=k)",path:"M525,115 Q528,155 535,195 Q545,240 565,268 Q590,290 660,297",note:"LPs well protected",note2:"Higher slippage for traders"}
    ].map((p,i) => (
      <g key={i}>
        <rect x={p.x} y={40} width={210} height={290} rx="10" fill={C.surface} stroke={p.color} strokeWidth="1.5" />
        <text x={p.x+105} y={60} textAnchor="middle" fill={p.color} fontSize="11" fontWeight="700" fontFamily={F}>{p.vol} → {p.a}</text>
        <text x={p.x+105} y={75} textAnchor="middle" fill={C.dim} fontSize="8" fontFamily={F}>{p.shape}</text>
        <line x1={p.x+30} y1={280} x2={p.x+180} y2={280} stroke={C.dim} strokeWidth="0.5" />
        <line x1={p.x+30} y1={95} x2={p.x+30} y2={280} stroke={C.dim} strokeWidth="0.5" />
        <path d={p.path} fill="none" stroke={p.color} strokeWidth="2.5" />
        <text x={p.x+105} y={308} textAnchor="middle" fill={p.color} fontSize="9" fontWeight="600" fontFamily={F}>{p.note}</text>
        <text x={p.x+105} y={322} textAnchor="middle" fill={C.muted} fontSize="8" fontFamily={F}>{p.note2}</text>
      </g>
    ))}
    <text x={240} y={195} fill={C.dim} fontSize="14">›</text><text x={475} y={195} fill={C.dim} fontSize="14">›</text>
    <rect x={120} y={340} width={480} height={22} rx="4" fill={C.surfaceLight} stroke={C.border} strokeWidth="0.8" />
    <text x={360} y={355} textAnchor="middle" fill={C.cyan} fontSize="8.5" fontWeight="600" fontFamily={F}>One parameter (A) does what tick redistribution needs hundreds of storage writes to approximate</text>
  </svg>
);

const DeltaSettlement = () => (
  <svg viewBox="0 0 720 200" style={{width:"100%"}}>
    <text x="360" y="20" textAnchor="middle" fill={C.text} fontSize="14" fontWeight="700" fontFamily={F}>Settlement: Who Is the Counterparty?</text>
    {[{x:0,title:"Normal V4 Swap",color:C.accent,rows:[["User","-1000 USDC","+0.45 ETH"],["CL Pool","+1000 USDC","-0.45 ETH"]]},
      {x:365,title:"StableSwap Hook Swap",color:C.pink,rows:[["User","-1000 USDC","+output ETH"],["Your Hook","+1000 USDC","-output ETH"],["CL Pool","0","0 (bypassed)"]]}
    ].map((side,si) => (
      <g key={si}>
        <text x={side.x+175} y={45} textAnchor="middle" fill={side.color} fontSize="11" fontWeight="700" fontFamily={F}>{side.title}</text>
        {side.rows.map((row,ri) => row.map((cell,ci) => (
          <g key={`${si}${ri}${ci}`}>
            <rect x={side.x+30+ci*90} y={55+ri*30} width={85} height={24} rx="4" fill={C.surfaceLight} stroke={ci===0?side.color:C.border} strokeWidth="1" />
            <text x={side.x+72+ci*90} y={71+ri*30} textAnchor="middle" fill={ci===0?side.color:C.text} fontSize="9" fontFamily={F}>{cell}</text>
          </g>
        )))}
        <text x={side.x+175} y={55+side.rows.length*30+18} textAnchor="middle" fill={C.green} fontSize="10" fontWeight="700" fontFamily={F}>NET: 0 ✓</text>
      </g>
    ))}
    <line x1={355} y1={38} x2={355} y2={180} stroke={C.border} strokeWidth="1" strokeDasharray="4,4" />
  </svg>
);

const BenefitCard = ({icon,title,desc,color}) => (
  <div style={{padding:"14px",background:C.surfaceLight,borderRadius:"10px",borderLeft:`3px solid ${color}`}}>
    <div style={{fontSize:"14px",marginBottom:"4px"}}>{icon}</div>
    <div style={{color,fontSize:"11px",fontWeight:"700",marginBottom:"4px",fontFamily:F}}>{title}</div>
    <div style={{color:C.muted,fontSize:"10px",lineHeight:"1.6",fontFamily:F}}>{desc}</div>
  </div>
);
const V4Benefits = () => (
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
    <BenefitCard icon="🔒" title="Atomic Settlement" desc="Flash accounting enforces every delta nets to zero or the entire tx reverts. Your hook's bugs can't corrupt the PoolManager." color={C.green} />
    <BenefitCard icon="🛡️" title="Reentrancy Protection" desc="unlock()/lock pattern ensures only one callback at a time. Eliminates the entire class of reentrancy exploits." color={C.accent} />
    <BenefitCard icon="🧹" title="Transient Storage Hygiene" desc="EIP-1153 transient storage wiped every tx. No stale deltas leak. Always a clean accounting slate." color={C.cyan} />
    <BenefitCard icon="⛽" title="Gas Efficiency" desc="Singleton: no contract per pool. Flash accounting: no intermediate transfers. Multi-hop settles in one batch." color={C.orange} />
    <BenefitCard icon="🔀" title="Routing & Multi-Hop" desc="Auto-discoverable by V4 routers. StableSwap → CL pool → User in one atomic tx. No custom router needed." color={C.pink} />
    <BenefitCard icon="🪙" title="ERC-6909 Accounting" desc="Claim tokens inside singleton instead of ERC-20 transfers. Cheaper operations for frequent traders and hooks." color={C.green} />
    <BenefitCard icon="📋" title="Audited Foundation" desc="PoolManager, delta resolution, token transfers extensively audited. You only audit YOUR curve math." color={C.accent} />
    <BenefitCard icon="💰" title="Native ETH" desc="ETH transfers ~21k gas vs ~40k for ERC-20. Your pool operates on ETH directly without WETH wrapping." color={C.cyan} />
  </div>
);

const CompareTable = () => {
  const rows = [["","Normal V4","StableSwap Hook"],["Pricing","Built-in CL tick math","Curve StableSwap + dynamic A"],["Curve shape","Fixed concentrated liquidity","Morphs: A↑=const-sum, A↓=const-product"],["Driver","Static tick ranges by LPs","Volume EWMA → A → curve shape"],["Fee","Static or getFee()","PD controller on dVol/dt"],["Reserves","PoolManager internal state","Hook's own storage (R₀, R₁)"],["CL used?","Yes — IS the engine","No — bypassed via BeforeSwapDelta"],["beforeSwap","Optional inspection","CRITICAL — solves curve, returns output"],["afterSwap","Optional logging","Records volume into EWMA"],["Gas (hook)","~0","~30-50k (EWMA + Newton + fee)"],["PM role","CL math + settlement","ONLY settlement (pure rail)"]];
  return (<div style={{display:"grid",gridTemplateColumns:"120px 1fr 1fr",gap:"1px",background:C.border,borderRadius:"10px",overflow:"hidden"}}>
    {rows.flatMap((r,i) => r.map((c,j) => (
      <div key={`${i}-${j}`} style={{padding:"8px 10px",background:i===0?C.surfaceHover:j===0?C.surfaceLight:C.surface,color:i===0?C.accent:j===0?C.muted:C.text,fontWeight:i===0||j===0?"600":"400",fontSize:i===0?"11px":"10px",lineHeight:"1.5",fontFamily:F}}>{c}</div>
    )))}
  </div>);
};

// ═══════════════════════════════════════
// CATEGORY 2: STABLESWAP MATH
// ═══════════════════════════════════════
function InteractiveCurve() {
  const [logA, setLogA] = useState(50);
  const A = Math.pow(10, -1 + logA / 100 * 4); // 0.1–1000 log scale
  const D = 200, pts = 200;
  const curves = useMemo(() => {
    const ss=[], cp=[], cs=[], k=(D/2)*(D/2);
    for (let i=1;i<=pts;i++) { const x=(i/pts)*D*0.95+1; ss.push({x,y:stableSwapY(x,A,D)}); cp.push({x,y:k/x}); cs.push({x,y:Math.max(0,D-x)}); }
    return {ss,cp,cs};
  }, [A]);
  const W=520,H=360,P=55;
  const sx=v=>P+(v/(D*0.98))*(W-P-20), sy=v=>H-P-(v/(D*0.98))*(H-P-20);
  const toP=pts=>pts.filter(p=>p.y>0&&p.y<D).map((p,i)=>`${i===0?"M":"L"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
  return (<div>
    <div style={{background:"#1a2332",border:`1px solid ${C.border}`,borderRadius:8,padding:14,marginBottom:14,fontFamily:F,fontSize:13,color:C.accent,lineHeight:2}}>
      <div>A·n²·(x₁ + x₂) + D = A·n²·D + D³/(4·x₁·x₂)</div>
      <div style={{color:C.muted,fontSize:11,marginTop:2}}>n=2 tokens, D=total invariant, A=amplification</div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
      {[{l:"Constant Sum",f:"x+y=D",d:"Perfect 1:1. Zero slippage. Runs out of tokens.",c:C.green},{l:"Constant Product",f:"x·y=k",d:"Infinite liquidity. Heavy slippage on large trades.",c:C.red},{l:"StableSwap",f:"A·blend",d:"Flat near equilibrium (low slippage), curves away (LP protection).",c:C.accent}].map((c,i)=>(
        <div key={i} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:12,borderTop:`3px solid ${c.c}`}}>
          <div style={{color:C.text,fontWeight:700,fontSize:12,marginBottom:3}}>{c.l}</div>
          <div style={{color:c.c,fontFamily:F,fontSize:11,marginBottom:6}}>{c.f}</div>
          <div style={{color:C.muted,fontSize:10,lineHeight:1.5}}>{c.d}</div>
        </div>
      ))}
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:16}}>
      <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:12}}>
        <span style={{color:C.text,fontFamily:F,fontSize:13}}>A = <span style={{color:C.accent,fontSize:18}}>{A<10?A.toFixed(2):Math.round(A)}</span></span>
        <input type="range" min={0} max={100} value={logA} onChange={e=>setLogA(+e.target.value)} style={{flex:1,accentColor:C.accent}} />
        <span style={{color:C.muted,fontSize:11,fontFamily:F}}>{A<1?"≈ Const Product":A>500?"≈ Const Sum":"Hybrid"}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",maxWidth:W,display:"block",margin:"0 auto"}}>
        <rect x={0} y={0} width={W} height={H} fill={C.bg} rx={8} />
        <line x1={P} y1={H-P} x2={W-10} y2={H-P} stroke={C.dim} strokeWidth={1.5} />
        <line x1={P} y1={H-P} x2={P} y2={10} stroke={C.dim} strokeWidth={1.5} />
        <Lbl x={W/2} y={H-10} text="Reserve x₁" /><Lbl x={15} y={H/2} text="x₂" size={10} anchor="start" />
        <Path d={toP(curves.cs)} color={C.green} width={1.5} dash="6,4" opacity={0.4} />
        <Path d={toP(curves.cp)} color={C.red} width={1.5} dash="6,4" opacity={0.4} />
        <Path d={toP(curves.ss)} color={C.accent} width={3} />
        <circle cx={sx(D/2)} cy={sy(D/2)} r={5} fill={C.orange} /><Lbl x={sx(D/2)+10} y={sy(D/2)-8} text="Equilibrium" color={C.orange} size={10} anchor="start" />
      </svg>
    </div>
  </div>);
}

function NewtonMethod() {
  const [logA, setLogA] = useState(50);
  const A = Math.round(Math.pow(10, logA / 100 * Math.log10(500))); // 1–500 log scale
  const D=200, targetX=130;
  const iters = useMemo(() => {
    const Ann=A*4, c=(D*D*D)/(4*targetX*Ann+1e-18), b=targetX+D/Ann;
    let y=D; const s=[{i:0,y}];
    for(let i=0;i<12;i++){const yP=y;y=(y*y+c)/(2*y+b-D);s.push({i:i+1,y,err:Math.abs(y-yP)});if(Math.abs(y-yP)<0.001)break;}
    return s;
  }, [A]);
  const W=520,H=240,P=55,maxY=D*1.1;
  const sx=i=>P+(i/Math.max(iters.length-1,1))*(W-P-20), sy_=v=>H-P-(v/maxY)*(H-P-20);
  const path=iters.map((s,i)=>`${i===0?"M":"L"}${sx(i).toFixed(1)},${sy_(s.y).toFixed(1)}`).join(" ");
  const finalY=iters[iters.length-1]?.y?.toFixed(4);
  return (<div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:14}}>
        <div style={{color:C.orange,fontWeight:700,fontSize:13,marginBottom:6}}>🎯 Analogy: Guessing a Temperature</div>
        <p style={{color:C.muted,fontSize:12,lineHeight:1.7,margin:0}}>Start at 200°C (guess), measure, adjust to 185°C, then 181°C, then 180.001°C. <strong style={{color:C.text}}>When the change ≤ 1 wei, you've "converged."</strong></p>
      </div>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:14}}>
        <div style={{color:C.red,fontWeight:700,fontSize:13,marginBottom:6}}>⚠️ Non-convergence</div>
        <p style={{color:C.muted,fontSize:12,lineHeight:1.7,margin:0}}>If the guess never settles, we burn gas for 255 iterations then revert. Reserve ratio bounds prevent extreme inputs that cause this.</p>
      </div>
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:16}}>
      <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:10}}>
        <span style={{color:C.text,fontFamily:F,fontSize:13}}>A = <span style={{color:C.accent}}>{A}</span></span>
        <input type="range" min={0} max={100} value={logA} onChange={e=>setLogA(+e.target.value)} style={{flex:1,accentColor:C.accent}} />
        <span style={{color:C.green,fontFamily:F,fontSize:11}}>Converged in {iters.length-1} steps → y={finalY}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",maxWidth:W,display:"block"}}>
        <rect width={W} height={H} fill={C.bg} rx={8} />
        <line x1={P} y1={H-P} x2={W-10} y2={H-P} stroke={C.dim} strokeWidth={1} /><line x1={P} y1={H-P} x2={P} y2={10} stroke={C.dim} strokeWidth={1} />
        <Lbl x={W/2} y={H-10} text="Iteration #" /><Lbl x={15} y={20} text="y guess" size={10} anchor="start" />
        <line x1={P} y1={sy_(parseFloat(finalY))} x2={W-10} y2={sy_(parseFloat(finalY))} stroke={C.green} strokeWidth={1} strokeDasharray="4,4" opacity={0.5} />
        <Lbl x={W-15} y={sy_(parseFloat(finalY))-6} text={`answer: ${finalY}`} color={C.green} size={9} anchor="end" />
        <Path d={path} color={C.accent} width={2.5} />
        {iters.map((s,i)=><circle key={i} cx={sx(i)} cy={sy_(s.y)} r={4} fill={i===iters.length-1?C.green:C.accent} />)}
      </svg>
    </div>
  </div>);
}

// ═══════════════════════════════════════
// CATEGORY 3: VOLUME TRACKING
// ═══════════════════════════════════════
function EwmaVsTwav() {
  const [sc, setSc] = useState("spike");
  const data = useMemo(() => {
    const B=60, raw=[];
    for(let i=0;i<B;i++){let v=10;if(sc==="spike"){v=i>=25&&i<=28?100:i>=29&&i<=32?40:10+Math.sin(i*0.3)*3;}else if(sc==="gradual"){v=10+(i/B)*40+Math.sin(i*0.5)*3;}else{v=10+Math.sin(i*0.8)*8+(i>40?20:0);} raw.push(v);}
    const a=0.15, ewma=[raw[0]], twavW=12, twav=[];
    for(let i=1;i<B;i++) ewma.push(a*raw[i]+(1-a)*ewma[i-1]);
    for(let i=0;i<B;i++){const s=Math.max(0,i-twavW+1);let sum=0;for(let j=s;j<=i;j++)sum+=raw[j];twav.push(sum/(i-s+1));}
    return {raw,ewma,twav,B};
  }, [sc]);
  const W=520,H=260,P=55,maxV=Math.max(...data.raw)*1.15;
  const sx=i=>P+(i/(data.B-1))*(W-P-20), sy_=v=>H-P-(v/maxV)*(H-P-20);
  const toP=arr=>arr.map((v,i)=>`${i===0?"M":"L"}${sx(i).toFixed(1)},${sy_(v).toFixed(1)}`).join(" ");
  return (<div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:14,borderTop:`3px solid ${C.red}`}}>
        <div style={{color:C.red,fontWeight:700,fontSize:13,marginBottom:6}}>TWAV (Time-Weighted Average)</div>
        <div style={{fontFamily:F,fontSize:11,color:C.orange,marginBottom:6}}>avg = Σ(volume) / N blocks</div>
        <ul style={{color:C.muted,fontSize:11,lineHeight:1.7,margin:0,paddingLeft:16}}>
          <li><strong style={{color:C.text}}>O(N) storage</strong> — must store last N block volumes</li>
          <li>1-hour on mainnet: <strong style={{color:C.red}}>300 storage slots</strong></li>
          <li>On Arbitrum: <strong style={{color:C.red}}>14,400 slots!</strong></li>
          <li>"Cliff effect" — old data drops off suddenly</li>
        </ul>
      </div>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:14,borderTop:`3px solid ${C.green}`}}>
        <div style={{color:C.green,fontWeight:700,fontSize:13,marginBottom:6}}>EWMA (Exponentially Weighted)</div>
        <div style={{fontFamily:F,fontSize:11,color:C.orange,marginBottom:6}}>ewma = α·new + (1-α)·old</div>
        <ul style={{color:C.muted,fontSize:11,lineHeight:1.7,margin:0,paddingLeft:16}}>
          <li><strong style={{color:C.green}}>O(1) storage</strong> — just ONE slot</li>
          <li>Same cost everywhere: <strong style={{color:C.green}}>1 SLOAD + 1 SSTORE</strong></li>
          <li>Smooth decay — no cliff, recent weighted more</li>
          <li>Lazy-updatable for skipped blocks</li>
        </ul>
      </div>
    </div>
    <div style={{display:"flex",gap:6,marginBottom:12}}>
      {[["spike","Flash Loan Spike"],["gradual","Gradual Ramp"],["shift","Regime Shift"]].map(([k,l])=>(
        <button key={k} onClick={()=>setSc(k)} style={{padding:"6px 12px",borderRadius:6,border:`1px solid ${sc===k?C.accent:C.border}`,background:sc===k?C.accentGlow:C.surface,color:sc===k?C.accent:C.muted,fontSize:11,fontFamily:F,cursor:"pointer"}}>{l}</button>
      ))}
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:16}}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",maxWidth:W,display:"block"}}>
        <rect width={W} height={H} fill={C.bg} rx={8} />
        <line x1={P} y1={H-P} x2={W-10} y2={H-P} stroke={C.dim} strokeWidth={1} /><line x1={P} y1={H-P} x2={P} y2={10} stroke={C.dim} strokeWidth={1} />
        <Lbl x={W/2} y={H-10} text="Block number" />
        {data.raw.map((v,i)=><rect key={i} x={sx(i)-2} y={sy_(v)} width={4} height={sy_(0)-sy_(v)} fill={C.dim} opacity={0.3} rx={1} />)}
        <Path d={toP(data.twav)} color={C.red} width={2} /><Path d={toP(data.ewma)} color={C.green} width={2.5} />
      </svg>
    </div>
  </div>);
}

function FastSlowEwma() {
  const data = useMemo(() => {
    const B=80, raw=[];
    for(let i=0;i<B;i++){let v=10+Math.sin(i*0.2)*2;if(i>=30&&i<=35)v=80;if(i>=36&&i<=38)v=30;if(i>=55&&i<=58)v=60;raw.push(v);}
    const aF=0.3,aS=0.05,fast=[raw[0]],slow=[raw[0]];
    for(let i=1;i<B;i++){fast.push(aF*raw[i]+(1-aF)*fast[i-1]);slow.push(aS*raw[i]+(1-aS)*slow[i-1]);}
    const ratio=fast.map((f,i)=>f/(slow[i]||1));
    return {raw,fast,slow,ratio,B};
  }, []);
  const W=520,H1=180,H2=120,P=55,maxV=Math.max(...data.raw)*1.1,maxR=Math.max(...data.ratio)*1.1;
  const sx=i=>P+(i/(data.B-1))*(W-P-20),sy1=v=>H1-P-(v/maxV)*(H1-P-20),sy2=v=>H2-30-((v-0.5)/(maxR-0.5))*(H2-50);
  const toP=(arr,s)=>arr.map((v,i)=>`${i===0?"M":"L"}${sx(i).toFixed(1)},${s(v).toFixed(1)}`).join(" ");
  return (<div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
      {[{r:"> 1.0",m:"Volume RISING",a:"Fee ↑, A ↓",c:C.red},{r:"≈ 1.0",m:"Volume STABLE",a:"Fee = base",c:C.accent},{r:"< 1.0",m:"Volume FALLING",a:"Fee ↓, A ↑",c:C.green}].map((r,i)=>(
        <div key={i} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:10,textAlign:"center"}}>
          <div style={{fontFamily:F,fontSize:16,color:r.c}}>{r.r}</div>
          <div style={{color:C.text,fontSize:11,fontWeight:700,marginBottom:2}}>{r.m}</div>
          <div style={{color:C.muted,fontSize:10}}>{r.a}</div>
        </div>
      ))}
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:16,marginBottom:8}}>
      <div style={{color:C.muted,fontSize:10,fontFamily:F,marginBottom:4}}>Volume & EWMAs</div>
      <svg viewBox={`0 0 ${W} ${H1}`} style={{width:"100%",maxWidth:W,display:"block"}}>
        <rect width={W} height={H1} fill={C.bg} rx={8} />
        <line x1={P} y1={H1-P} x2={W-10} y2={H1-P} stroke={C.dim} strokeWidth={1} />
        {data.raw.map((v,i)=>i%3===0?<rect key={i} x={sx(i)-1.5} y={sy1(v)} width={3} height={sy1(0)-sy1(v)} fill={C.dim} opacity={0.3} rx={0.5} />:null)}
        <Path d={toP(data.fast,sy1)} color={C.orange} width={2.5} /><Path d={toP(data.slow,sy1)} color={C.accent} width={2} dash="6,3" />
      </svg>
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:16}}>
      <div style={{color:C.muted,fontSize:10,fontFamily:F,marginBottom:4}}>Derivative Signal (fast/slow ratio) — drives fee controller</div>
      <svg viewBox={`0 0 ${W} ${H2}`} style={{width:"100%",maxWidth:W,display:"block"}}>
        <rect width={W} height={H2} fill={C.bg} rx={8} />
        <line x1={P} y1={H2-30} x2={W-10} y2={H2-30} stroke={C.dim} strokeWidth={1} />
        <line x1={P} y1={sy2(1)} x2={W-10} y2={sy2(1)} stroke={C.dim} strokeWidth={1} strokeDasharray="4,4" />
        <Lbl x={P-8} y={sy2(1)+3} text="1.0" size={9} anchor="end" />
        <Path d={toP(data.ratio,sy2)} color={C.orange} width={2} />
        <rect x={sx(30)-2} y={10} width={sx(35)-sx(30)+4} height={H2-42} fill={C.red} opacity={0.08} rx={3} />
        <Lbl x={sx(32.5)} y={22} text="SPIKE" color={C.red} size={9} />
      </svg>
    </div>
  </div>);
}

// ═══════════════════════════════════════
// CATEGORY 4: A PARAMETER
// ═══════════════════════════════════════
function SigmoidMapping() {
  const [mapType,setMapType]=useState("sigmoid");
  const aMin=4,aMax=2000,vMax=200,vMid=100;
  const W=520,H=280,P=60;
  const sx=v=>P+(v/vMax)*(W-P-20), sy_=a=>H-P-((a-aMin)/(aMax-aMin))*(H-P-20);
  const curves=useMemo(()=>{
    const lin=[],exp_=[],sig=[];
    for(let v=0;v<=vMax;v++){lin.push({v,a:aMax-(v/vMax)*(aMax-aMin)});exp_.push({v,a:aMin+(aMax-aMin)*Math.exp(-4*v/vMax)});sig.push({v,a:sigmoidMap(v,vMid,aMin,aMax)});}
    return {lin,exp:exp_,sig};
  },[]);
  const toP=pts=>pts.map((p,i)=>`${i===0?"M":"L"}${sx(p.v).toFixed(1)},${sy_(p.a).toFixed(1)}`).join(" ");
  const info={linear:{l:"Linear",f:"A = A_MAX − t × (A_MAX − A_MIN)",c:C.accent,d:curves.lin},exponential:{l:"Exponential",f:"A = A_MIN + (A_MAX − A_MIN) × e^(−k·t)",c:C.green,d:curves.exp},sigmoid:{l:"Sigmoid ★",f:"A = A_MIN + (A_MAX − A_MIN) / (1 + e^(k·(v − v_mid)))",c:C.orange,d:curves.sig}};
  const a=info[mapType];
  return (<div>
    <div style={{display:"flex",gap:6,marginBottom:14}}>
      {Object.entries(info).map(([k,v])=>(<button key={k} onClick={()=>setMapType(k)} style={{padding:"7px 12px",borderRadius:6,border:`1px solid ${mapType===k?v.c:C.border}`,background:mapType===k?v.c+"22":C.surface,color:mapType===k?v.c:C.muted,fontSize:11,fontFamily:F,cursor:"pointer",fontWeight:mapType===k?700:400}}>{v.l}</button>))}
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:16}}>
      <div style={{fontFamily:F,fontSize:12,color:a.c,marginBottom:10,background:C.bg,padding:8,borderRadius:6}}>{a.f}</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",maxWidth:W,display:"block",margin:"0 auto"}}>
        <rect width={W} height={H} fill={C.bg} rx={8} />
        <line x1={P} y1={H-P} x2={W-10} y2={H-P} stroke={C.dim} strokeWidth={1.5} /><line x1={P} y1={H-P} x2={P} y2={10} stroke={C.dim} strokeWidth={1.5} />
        <Lbl x={W/2} y={H-10} text="Volume EWMA →" /><Lbl x={12} y={H/2} text="A ↑" size={10} anchor="start" />
        {Object.entries(curves).map(([k,pts])=>{const key=k==="lin"?"linear":k==="exp"?"exponential":"sigmoid";return key!==mapType?<Path key={k} d={toP(pts)} color={C.dim} width={1} dash="4,4" opacity={0.3} />:null;})}
        <Path d={toP(a.d)} color={a.c} width={3} />
        <rect x={sx(0)} y={sy_(aMax)} width={sx(30)-sx(0)} height={sy_(aMin)-sy_(aMax)} fill={C.green} opacity={0.04} />
        <Lbl x={sx(15)} y={sy_(aMax)+14} text="Low vol → A HIGH" color={C.green} size={8} />
        <rect x={sx(170)} y={sy_(aMax)} width={sx(200)-sx(170)} height={sy_(aMin)-sy_(aMax)} fill={C.red} opacity={0.04} />
        <Lbl x={sx(185)} y={sy_(aMax)+14} text="High vol → A LOW" color={C.red} size={8} />
      </svg>
    </div>
  </div>);
}

function PidVsDirect() {
  const [sc,setSc]=useState("sustained");
  const aMin=50,aMax=2000,maxRate=0.05;
  const aTarget=v=>sigmoidMap(v,100,aMin,aMax);
  const vols=useMemo(()=>{const s=[],sp=[],o=[],at=[];for(let i=0;i<120;i++){s.push(i<20?30:150);sp.push(i>=30&&i<=34?200:30+Math.sin(i*0.2)*5);o.push(50+80*Math.sin(i*0.15)+20*Math.sin(i*0.5));at.push(i<40?30:i<80?170:20);}return{sustained:s,spike:sp,oscillating:o,attack:at};},[]);
  const vol=vols[sc];
  const dr=useMemo(()=>{const r=[];let A=(aMin+aMax)/2;for(let i=0;i<vol.length;i++){const t=aTarget(vol[i]),d=Math.max(-maxRate*A,Math.min(maxRate*A,t-A));A=Math.max(aMin,Math.min(aMax,A+d));r.push({A,aDesired:t});}return r;},[vol]);
  const pr=useMemo(()=>{const r=[];let A=(aMin+aMax)/2,integral=0,prevE=0;for(let i=0;i<vol.length;i++){const t=aTarget(vol[i]),e=t-A;const pot=A+0.15*e+0.008*(integral+e)+0.05*(e-prevE);if(pot>aMin&&pot<aMax)integral+=e;else integral*=0.95;const raw=0.15*e+0.008*integral+0.05*(e-prevE);const d=Math.max(-maxRate*A,Math.min(maxRate*A,raw));A=Math.max(aMin,Math.min(aMax,A+d));prevE=e;r.push({A,aDesired:t});}return r;},[vol]);
  const W=540,H1=140,H2=220,P=60;
  const sx=i=>P+(i/(vol.length-1))*(W-P-20),syV=v=>H1-30-(v/220)*(H1-50),syA=a=>H2-40-((a-aMin)/(aMax-aMin))*(H2-60);
  const descs={sustained:"Volume jumps 30→150 and stays. PID's I-term gradually eliminates the steady-state offset that direct mapping has.",spike:"Flash loan spike. PID's I-term accumulates during spike — watch the overshoot after. Direct mapping tracks clean.",oscillating:"Volume oscillates. PID's I-term lags and fights the oscillation. Direct mapping follows without phase lag.",attack:"Attacker sustains vol=170 for 40 epochs, then drops. PID's integral causes delayed recovery. Direct recovers immediately."};
  return (<div>
    <div style={{background:"#0f1a0f",border:`1px solid ${C.green}40`,borderRadius:8,padding:14,marginBottom:14}}>
      <p style={{color:C.text,fontSize:13,lineHeight:1.7,margin:0}}><strong>PID with anti-windup is viable.</strong> <span style={{color:C.muted}}>Clamping output to [A_MIN, A_MAX] + rate-limiting makes the I-term safe. The question: does I-term's steady-state error elimination outweigh slower manipulation recovery?</span></p>
    </div>
    <div style={{display:"flex",gap:6,marginBottom:12}}>
      {[["sustained","Sustained Shift"],["spike","Flash Loan"],["oscillating","Oscillating"],["attack","Attack+Drop"]].map(([k,l])=>(<button key={k} onClick={()=>setSc(k)} style={{padding:"6px 12px",borderRadius:6,border:`1px solid ${sc===k?C.accent:C.border}`,background:sc===k?C.accentGlow:C.surface,color:sc===k?C.accent:C.muted,fontSize:11,fontFamily:F,cursor:"pointer"}}>{l}</button>))}
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:14,marginBottom:8}}>
      <div style={{color:C.muted,fontSize:10,fontFamily:F,marginBottom:4}}>Volume input</div>
      <svg viewBox={`0 0 ${W} ${H1}`} style={{width:"100%",display:"block"}}>
        <rect width={W} height={H1} fill={C.bg} rx={8} /><line x1={P} y1={H1-30} x2={W-10} y2={H1-30} stroke={C.dim} strokeWidth={1} />
        {vol.map((v,i)=>i%3===0?<rect key={i} x={sx(i)-1} y={syV(v)} width={2.5} height={syV(0)-syV(v)} fill={C.dim} opacity={0.4} rx={0.5} />:null)}
      </svg>
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:14,marginBottom:12}}>
      <div style={{color:C.muted,fontSize:10,fontFamily:F,marginBottom:4}}>A parameter response</div>
      <svg viewBox={`0 0 ${W} ${H2}`} style={{width:"100%",display:"block"}}>
        <rect width={W} height={H2} fill={C.bg} rx={8} /><line x1={P} y1={H2-40} x2={W-10} y2={H2-40} stroke={C.dim} strokeWidth={1} /><line x1={P} y1={H2-40} x2={P} y2={10} stroke={C.dim} strokeWidth={1} />
        <Path d={dr.map((p,i)=>`${i===0?"M":"L"}${sx(i).toFixed(1)},${syA(p.aDesired).toFixed(1)}`).join(" ")} color={C.dim} width={1} dash="3,3" opacity={0.4} />
        <Path d={dr.map((p,i)=>`${i===0?"M":"L"}${sx(i).toFixed(1)},${syA(p.A).toFixed(1)}`).join(" ")} color={C.orange} width={2.5} />
        <Path d={pr.map((p,i)=>`${i===0?"M":"L"}${sx(i).toFixed(1)},${syA(p.A).toFixed(1)}`).join(" ")} color={C.accent} width={2.5} />
        <g transform={`translate(${W-200},12)`}><rect width={188} height={56} fill={C.bg} stroke={C.border} rx={4} opacity={0.95} />
          <line x1={8} y1={14} x2={24} y2={14} stroke={C.dim} strokeWidth={1} strokeDasharray="3,3" /><Lbl x={30} y={18} text="Target A" color={C.dim} size={9} anchor="start" />
          <line x1={8} y1={28} x2={24} y2={28} stroke={C.orange} strokeWidth={2.5} /><Lbl x={30} y={32} text="Direct mapping + rate limit" color={C.orange} size={9} anchor="start" />
          <line x1={8} y1={42} x2={24} y2={42} stroke={C.accent} strokeWidth={2.5} /><Lbl x={30} y={46} text="PID + rate limit + clamp" color={C.accent} size={9} anchor="start" />
        </g>
      </svg>
    </div>
    <div style={{background:"#1a2332",border:`1px solid ${C.border}`,borderRadius:8,padding:12}}>
      <p style={{color:C.muted,fontSize:12,lineHeight:1.7,margin:0}}>{descs[sc]}</p>
    </div>
  </div>);
}

function ATimingRates() {
  return (<div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:16,marginBottom:16}}>
      <div style={{color:C.accent,fontWeight:700,fontSize:14,marginBottom:10}}>Curve's Rate Limits vs Ours</div>
      <div style={{display:"grid",gridTemplateColumns:"auto 1fr 1fr",gap:"1px",background:C.border,borderRadius:8,overflow:"hidden",fontSize:11,fontFamily:F}}>
        {[["Constraint","Curve (Governance)","Our Hook (Automatic)"],["Max change/ramp","10× (up or down)","5% per epoch (~20× safer)"],["Min ramp duration","86,400s (1 day)","4–6 hour epochs"],["Max A","1,000,000","5,000 × A_PRECISION"],["Min A","Not enforced","n^n = 4 (convergence)"],["Interpolation","Linear ramp","Linear ramp"],["Trigger","Admin calls ramp_A()","Volume EWMA auto-computes"]].map((r,i)=>r.map((c,j)=>(
          <div key={`${i}${j}`} style={{padding:"8px 10px",background:i===0?C.surfaceHover:C.surface,color:i===0?C.accent:j===0?C.muted:j===1?C.accent:C.green,fontWeight:i===0?"700":"400"}}>{c}</div>
        )))}
      </div>
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:16,marginBottom:16}}>
      <div style={{color:C.orange,fontWeight:700,fontSize:14,marginBottom:10}}>Two Calculation Cycles — How They Coexist</div>
      <div style={{background:C.bg,borderRadius:8,padding:14,fontFamily:F,fontSize:11,lineHeight:2.2,color:C.muted}}>
        <div style={{color:C.dim}}>{"// ═══ EPOCH BOUNDARY (every 4-6 hours) ═══"}</div>
        <div style={{color:C.orange}}>① Read volumeEWMA (from all recent swaps)</div>
        <div style={{color:C.orange}}>② Call IACalculator.computeA(volumeEWMA, currentA)</div>
        <div style={{color:C.orange}}>③ Clamp: |A_target - A_current| {"<="} 5% of A_current</div>
        <div style={{color:C.orange}}>④ Store: A_start=A_current, A_end=A_target_clamped</div>
        <div style={{color:C.dim,marginTop:8}}>{"// ═══ EVERY SWAP (many times per epoch) ═══"}</div>
        <div style={{color:C.accent}}>① t = (block.number - ramp_start) / epoch_length</div>
        <div style={{color:C.text,fontWeight:700}}>② A_effective = A_start + t × (A_end - A_start)</div>
        <div style={{color:C.accent}}>③ Use A_effective in getD() and getY()</div>
      </div>
      <p style={{color:C.muted,fontSize:12,lineHeight:1.7,marginTop:12,marginBottom:0}}>They don't collide: epoch calculation sets targets, per-swap reads interpolated value. A new epoch <strong style={{color:C.text}}>cannot start until the current ramp completes</strong>. Exactly how Curve's <code style={{background:C.bg,padding:"2px 4px",borderRadius:4}}>ramp_A()</code> and <code style={{background:C.bg,padding:"2px 4px",borderRadius:4}}>_A()</code> work.</p>
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:16}}>
      <div style={{color:C.cyan,fontWeight:700,fontSize:14,marginBottom:10}}>Pluggable IACalculator Architecture (v1.1)</div>
      <p style={{color:C.muted,fontSize:12,lineHeight:1.7,marginBottom:10}}>A calculation lives in a <strong style={{color:C.text}}>separate contract</strong> implementing IACalculator. The hook treats it as untrusted: clamps output, rate-limits, try/catch with gas limit. Admin can swap calculators via timelock.</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <div style={{background:C.bg,border:`1px solid ${C.orange}40`,borderRadius:8,padding:12}}>
          <div style={{color:C.orange,fontWeight:700,fontSize:12,marginBottom:4}}>SigmoidACalculator</div>
          <p style={{color:C.muted,fontSize:11,lineHeight:1.6,margin:0}}>Stateless sigmoid mapping. ~500 gas. Zero path dependency. Fully auditable. Default at deployment.</p>
        </div>
        <div style={{background:C.bg,border:`1px solid ${C.accent}40`,borderRadius:8,padding:12}}>
          <div style={{color:C.accent,fontWeight:700,fontSize:12,marginBottom:4}}>PIDACalculator</div>
          <p style={{color:C.muted,fontSize:11,lineHeight:1.6,margin:0}}>PID + 3-layer anti-windup. ~2,500 gas. Eliminates steady-state error. Available for admin swap after tuning.</p>
        </div>
      </div>
    </div>
  </div>);
}

function PidDeepDive() {
  return (<div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
      <div style={{background:C.surface,border:`1px solid ${C.orange}40`,borderRadius:8,padding:14,borderTop:`3px solid ${C.orange}`}}>
        <div style={{color:C.orange,fontWeight:700,fontSize:13,marginBottom:10}}>Direct Mapping + Rate Limit</div>
        <div style={{fontFamily:F,fontSize:10,color:C.orange,marginBottom:10,background:C.bg,padding:6,borderRadius:4}}>A_target = sigmoid(volume)<br/>A_new = A_old + clamp(delta, ±5%)</div>
        <div style={{color:C.green,fontSize:11,fontWeight:700,marginBottom:4}}>Strengths</div>
        <ul style={{color:C.muted,fontSize:11,lineHeight:1.7,paddingLeft:14,margin:"0 0 8px"}}>
          <li><strong style={{color:C.text}}>Zero state</strong> — no integral to manipulate</li>
          <li><strong style={{color:C.text}}>Instant recovery</strong> from manipulation</li>
          <li><strong style={{color:C.text}}>Simple</strong> — fewer params, auditable</li>
        </ul>
        <div style={{color:C.red,fontSize:11,fontWeight:700,marginBottom:4}}>Weaknesses</div>
        <ul style={{color:C.muted,fontSize:11,lineHeight:1.7,paddingLeft:14,margin:0}}>
          <li>Steady-state offset under rate limiting</li>
          <li>Sigmoid calibration matters a lot</li>
        </ul>
      </div>
      <div style={{background:C.surface,border:`1px solid ${C.accent}40`,borderRadius:8,padding:14,borderTop:`3px solid ${C.accent}`}}>
        <div style={{color:C.accent,fontWeight:700,fontSize:13,marginBottom:10}}>PID + Anti-Windup + Clamp</div>
        <div style={{fontFamily:F,fontSize:10,color:C.accent,marginBottom:10,background:C.bg,padding:6,borderRadius:4}}>error = A_target - A_current<br/>integral += error (if !saturated)<br/>A_new = clamp(A + Kp·e + Ki·∫e + Kd·de/dt)</div>
        <div style={{color:C.green,fontSize:11,fontWeight:700,marginBottom:4}}>Strengths</div>
        <ul style={{color:C.muted,fontSize:11,lineHeight:1.7,paddingLeft:14,margin:"0 0 8px"}}>
          <li><strong style={{color:C.text}}>Zero steady-state error</strong></li>
          <li><strong style={{color:C.text}}>Smoother transitions</strong> via D-term</li>
          <li>Less sensitive to sigmoid calibration</li>
        </ul>
        <div style={{color:C.red,fontSize:11,fontWeight:700,marginBottom:4}}>Weaknesses</div>
        <ul style={{color:C.muted,fontSize:11,lineHeight:1.7,paddingLeft:14,margin:0}}>
          <li>Slower recovery (integral must decay)</li>
          <li>More params to tune (Ki, Kp, Kd)</li>
          <li>Extra gas (~2 SSTOREs/epoch)</li>
        </ul>
      </div>
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:16,marginBottom:16}}>
      <div style={{color:C.accent,fontWeight:700,fontSize:13,marginBottom:10}}>3-Layer Anti-Windup (makes I-term safe)</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
        {[{t:"1. Conditional Integration",d:"Only add to integral when output NOT saturated at A_MIN/A_MAX.",c:C.accent},{t:"2. Back-Calc Decay",d:"When saturated, actively decay integral (integral *= 0.95/epoch). Prevents stale state.",c:C.green},{t:"3. Integral Clamping",d:"Hard-bound: |integral| ≤ MAX_INTEGRAL. Even if anti-windup fails, impact is bounded.",c:C.orange}].map((item,i)=>(
          <div key={i} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,padding:10}}>
            <div style={{color:item.c,fontWeight:700,fontSize:11,marginBottom:4}}>{item.t}</div>
            <p style={{color:C.muted,fontSize:10,lineHeight:1.6,margin:0}}>{item.d}</p>
          </div>
        ))}
      </div>
    </div>
    <div style={{background:"#1a1a2e",border:`1px solid ${C.accent}40`,borderRadius:8,padding:14}}>
      <div style={{color:C.accent,fontWeight:700,fontSize:13,marginBottom:8}}>Decision Framework</div>
      <div style={{fontSize:12,color:C.muted,lineHeight:1.8}}>
        <p style={{margin:"0 0 8px"}}><strong style={{color:C.orange}}>Choose Direct (Sigmoid) if:</strong> You prioritize simplicity, auditability, fastest recovery. <strong style={{color:C.text}}>Best for Phase 1, smaller TVL.</strong></p>
        <p style={{margin:"0 0 8px"}}><strong style={{color:C.accent}}>Choose PID if:</strong> You want precise A tracking, zero offset. <strong style={{color:C.text}}>Best for mature deployment, large TVL with data to tune Ki.</strong></p>
        <p style={{margin:0}}><strong style={{color:C.green}}>v1.1 approach:</strong> Both deployed. <strong style={{color:C.text}}>Sigmoid default, PID available for admin swap via timelock.</strong></p>
      </div>
    </div>
  </div>);
}

// ═══════════════════════════════════════
// CATEGORY 5: FEE CONTROLLER
// ═══════════════════════════════════════
function PDController() {
  const [volume,setVolume]=useState(50),[dVol,setDVol]=useState(0);
  const Kp=0.3,Kd=1.5,base=0.1,fMin=0.01,fMax=1.0,baseline=50;
  const pErr=(volume-baseline)/baseline, dSig=dVol/100;
  const raw=base+Kp*pErr+Kd*dSig, fee=Math.max(fMin,Math.min(fMax,raw));
  const feeData=useMemo(()=>{const p=[];for(let d=-100;d<=200;d+=5)p.push({d,f:Math.max(fMin,Math.min(fMax,base+Kp*pErr+Kd*d/100))});return p;},[volume]);
  const W=520,H=220,P=55;
  const sx=d=>P+((d+100)/300)*(W-P-20), sy_=f=>H-P-(f/fMax)*(H-P-20);
  return (<div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
      {[{l:"Static Fee",f:"fee = 0.3%",d:"Leaves money on table during spikes. Overcharges during calm.",c:C.dim,o:0.5},{l:"P-only",f:"fee = base + Kp·vol",d:"Reacts to level. Can't detect the spike itself. Slow.",c:C.muted,o:0.7},{l:"PD Controller ★",f:"fee = base + Kp·vol + Kd·dV/dt",d:"D-term detects acceleration. Fee spikes INSTANTLY on surges, relaxes when stable.",c:C.accent,o:1}].map((c,i)=>(
        <div key={i} style={{background:i===2?"#0d1a2e":C.surface,border:`1px solid ${i===2?C.accent:C.border}`,borderRadius:8,padding:12,opacity:c.o}}>
          <div style={{color:c.c,fontWeight:700,fontSize:12,marginBottom:4}}>{c.l}</div>
          <div style={{fontFamily:F,fontSize:10,color:c.c,marginBottom:6}}>{c.f}</div>
          <p style={{color:C.muted,fontSize:10,lineHeight:1.5,margin:0}}>{c.d}</p>
        </div>
      ))}
    </div>
    <div style={{background:C.surface,borderRadius:10,border:`1px solid ${C.border}`,padding:16}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
        <div><label style={{color:C.muted,fontSize:10,fontFamily:F,display:"block",marginBottom:4}}>Volume (EWMA): <span style={{color:C.accent}}>{volume}</span></label>
          <input type="range" min={0} max={200} value={volume} onChange={e=>setVolume(+e.target.value)} style={{width:"100%",accentColor:C.accent}} /></div>
        <div><label style={{color:C.muted,fontSize:10,fontFamily:F,display:"block",marginBottom:4}}>dVol/dt: <span style={{color:C.orange}}>{dVol>0?"+":""}{dVol}</span></label>
          <input type="range" min={-100} max={200} value={dVol} onChange={e=>setDVol(+e.target.value)} style={{width:"100%",accentColor:C.orange}} /></div>
      </div>
      <div style={{display:"flex",gap:14,marginBottom:12,fontFamily:F,fontSize:11,justifyContent:"center"}}>
        <span style={{color:C.muted}}>P=<span style={{color:C.accent}}>{pErr.toFixed(3)}</span></span>
        <span style={{color:C.muted}}>D=<span style={{color:C.orange}}>{dSig.toFixed(3)}</span></span>
        <span style={{color:fee>=fMax?C.red:fee<=fMin?C.green:C.accent,fontWeight:700,fontSize:16}}>Fee={fee.toFixed(3)}%{fee>=fMax?" (MAX)":fee<=fMin?" (MIN)":""}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",maxWidth:W,display:"block"}}>
        <rect width={W} height={H} fill={C.bg} rx={8} />
        <line x1={P} y1={H-P} x2={W-10} y2={H-P} stroke={C.dim} strokeWidth={1} /><line x1={P} y1={H-P} x2={P} y2={10} stroke={C.dim} strokeWidth={1} />
        <Lbl x={W/2} y={H-10} text="dVol/dt" /><Lbl x={15} y={20} text="Fee %" size={10} anchor="start" />
        <line x1={P} y1={sy_(fMax)} x2={W-10} y2={sy_(fMax)} stroke={C.red} strokeWidth={1} strokeDasharray="4,4" opacity={0.4} />
        <Lbl x={W-15} y={sy_(fMax)-4} text="MAX" color={C.red} size={9} anchor="end" />
        <line x1={P} y1={sy_(fMin)} x2={W-10} y2={sy_(fMin)} stroke={C.green} strokeWidth={1} strokeDasharray="4,4" opacity={0.4} />
        <Lbl x={W-15} y={sy_(fMin)+12} text="MIN" color={C.green} size={9} anchor="end" />
        <Path d={feeData.map((p,i)=>`${i===0?"M":"L"}${sx(p.d).toFixed(1)},${sy_(p.f).toFixed(1)}`).join(" ")} color={C.accent} width={2.5} />
        <circle cx={sx(dVol)} cy={sy_(fee)} r={6} fill={C.orange} stroke={C.bg} strokeWidth={2} />
      </svg>
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:14,marginTop:12}}>
      <div style={{color:C.green,fontWeight:700,fontSize:12,marginBottom:6}}>Safety properties</div>
      <ul style={{color:C.muted,fontSize:11,lineHeight:1.7,paddingLeft:16,margin:0}}>
        <li><strong style={{color:C.text}}>Hard bounded</strong>: fee always in [FEE_MIN, FEE_MAX]</li>
        <li><strong style={{color:C.text}}>No state accumulation</strong>: unlike PID, PD has no integral windup</li>
        <li><strong style={{color:C.text}}>Inputs are EWMA-smoothed</strong>: dampens manipulation attempts</li>
        <li><strong style={{color:C.text}}>Deterministic</strong>: same EWMA state → same fee. No hidden state</li>
      </ul>
    </div>
  </div>);
}

// ═══════════════════════════════════════
// NAVIGATION & MAIN APP
// ═══════════════════════════════════════
const CATEGORIES = [
  { id: "arch", label: "V4 Architecture", icon: "🏗️", tabs: [
    { id: "normal", label: "Normal Swap", C: NormalSwapDiagram },
    { id: "hook", label: "Hook Swap", C: HookSwapDiagram },
    { id: "morph", label: "Curve Morphing", C: CurveMorphDiagram },
    { id: "delta", label: "Settlement", C: DeltaSettlement },
    { id: "benefits", label: "V4 Benefits", C: V4Benefits },
    { id: "compare", label: "Comparison", C: CompareTable },
  ]},
  { id: "math", label: "StableSwap Math", icon: "📐", tabs: [
    { id: "curve", label: "Interactive Curve", C: InteractiveCurve },
    { id: "newton", label: "Newton's Method", C: NewtonMethod },
  ]},
  { id: "vol", label: "Volume Tracking", icon: "📊", tabs: [
    { id: "ewma", label: "EWMA vs TWAV", C: EwmaVsTwav },
    { id: "fastslow", label: "Fast/Slow EWMA", C: FastSlowEwma },
  ]},
  { id: "aparam", label: "A Parameter", icon: "🎛️", tabs: [
    { id: "timing", label: "Timing & Rates", C: ATimingRates },
    { id: "sigmoid", label: "Sigmoid Mapping", C: SigmoidMapping },
    { id: "pidvs", label: "PID vs Direct", C: PidVsDirect },
    { id: "piddeep", label: "PID Deep Dive", C: PidDeepDive },
  ]},
  { id: "fee", label: "Fee Controller", icon: "💰", tabs: [
    { id: "pd", label: "PD Controller", C: PDController },
  ]},
];

export default function App() {
  const [catIdx, setCatIdx] = useState(0);
  const [tabIdx, setTabIdx] = useState(0);
  const cat = CATEGORIES[catIdx];
  const tab = cat.tabs[Math.min(tabIdx, cat.tabs.length - 1)];
  const TabContent = tab.C;

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'IBM Plex Sans', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "16px 12px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <h1 style={{ fontSize: 18, fontWeight: 800, margin: 0, fontFamily: F, color: C.text }}>Volume-Adaptive StableSwap Hook</h1>
          <p style={{ color: C.dim, fontSize: 10, marginTop: 2, fontFamily: F }}>Complete interactive reference · 15 pages · 5 categories</p>
          <a href="./Volume-Adaptive-StableSwap-Hook-Requirements-v1.1.docx" download style={{
            display: "inline-block", marginTop: 16, padding: "10px 22px", borderRadius: 8,
            background: C.surface, border: `1px solid ${C.border}`, color: C.accent,
            fontSize: 13, fontFamily: F, fontWeight: 600, textDecoration: "none",
          }}>Download Requirements v1.1 (.docx)</a>
        </div>

        {/* Category selector */}
        <div style={{ display: "flex", gap: 3, marginBottom: 10, background: C.surface, borderRadius: 10, padding: 4, border: `1px solid ${C.border}` }}>
          {CATEGORIES.map((c, i) => (
            <button key={c.id} onClick={() => { setCatIdx(i); setTabIdx(0); }} style={{
              flex: 1, padding: "8px 4px", borderRadius: 7, border: "none", cursor: "pointer",
              fontSize: 10, fontFamily: F, fontWeight: catIdx === i ? 700 : 400,
              background: catIdx === i ? C.accent : "transparent",
              color: catIdx === i ? "#fff" : C.muted,
            }}>{c.icon} {c.label}</button>
          ))}
        </div>

        {/* Sub-tab selector */}
        {cat.tabs.length > 1 && (
          <div style={{ display: "flex", gap: 3, marginBottom: 16, paddingLeft: 4, paddingRight: 4 }}>
            {cat.tabs.map((t, i) => (
              <button key={t.id} onClick={() => setTabIdx(i)} style={{
                padding: "6px 10px", borderRadius: 6, border: `1px solid ${tabIdx === i ? C.accent : C.border}`,
                background: tabIdx === i ? C.accentGlow : "transparent", color: tabIdx === i ? C.accent : C.dim,
                fontSize: 10, fontFamily: F, cursor: "pointer", fontWeight: tabIdx === i ? 700 : 400,
              }}>{t.label}</button>
            ))}
          </div>
        )}

        {/* Content */}
        <TabContent />
      </div>
    </div>
  );
}
