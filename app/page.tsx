"use client";

import { useMemo, useState } from "react";

type Family = "retimer" | "module" | "gearbox" | "taurus" | "leo" | "scorpio";
type Quarter = {
  quarter: string; total: number; retimer: number; module: number; gearbox: number;
  taurus: number; leo: number; scorpio: number; gen4: number; gen5: number; gen6: number;
};

const quarters: Quarter[] = [
  { quarter:"Q1 2024", total:65.258, retimer:60, module:2.5, gearbox:0, taurus:1.5, leo:1.058, scorpio:.2, gen4:8, gen5:52, gen6:0 },
  { quarter:"Q2 2024", total:76.85, retimer:66.975, module:3.525, gearbox:0, taurus:3.5, leo:2.5, scorpio:.35, gen4:8.3, gen5:58.675, gen6:0 },
  { quarter:"Q3 2024", total:113.086, retimer:88.36, module:5.64, gearbox:0, taurus:15, leo:2.586, scorpio:1.5, gen4:8.6, gen5:79.76, gen6:0 },
  { quarter:"Q4 2024", total:141.096, retimer:103.23, module:7.77, gearbox:0, taurus:26, leo:1.096, scorpio:3, gen4:8.9, gen5:94.33, gen6:0 },
  { quarter:"Q1 2025", total:159.442, retimer:115, module:10, gearbox:0, taurus:25, leo:4.442, scorpio:5, gen4:9.2, gen5:105.8, gen6:0 },
  { quarter:"Q2 2025", total:191.925, retimer:127.4, module:11.9, gearbox:.7, taurus:25, leo:4.925, scorpio:22, gen4:9.5, gen5:111.53, gen6:6.37 },
  { quarter:"Q3 2025", total:230.575, retimer:135, module:13.5, gearbox:1.5, taurus:35, leo:5.575, scorpio:40, gen4:9.8, gen5:111.7, gen6:13.5 },
  { quarter:"Q4 2025", total:270.583, retimer:142.044, module:15.162, gearbox:2.394, taurus:43, leo:6.983, scorpio:61, gen4:10.2, gen5:106.27608, gen6:25.56792 },
  { quarter:"Q1 2026", total:308.361, retimer:182.961, module:20.557, gearbox:2.056, taurus:46, leo:10.287, scorpio:46.5, gen4:10.6, gen5:126.62075, gen6:45.74025 },
  { quarter:"Q2 2026", total:392.4, retimer:184.8, module:21, gearbox:4.2, taurus:50, leo:7.4, scorpio:125, gen4:11, gen5:118.36, gen6:55.44 },
];

const familyMeta: Record<Family, { label:string; color:string }> = {
  retimer:{ label:"Standalone retimer IC", color:"#ff5a1f" },
  module:{ label:"Aries smart cable modules", color:"#e5b94e" },
  gearbox:{ label:"Aries gearboxes & other", color:"#b48d38" },
  taurus:{ label:"Taurus", color:"#4d8f8b" },
  leo:{ label:"Leo", color:"#8aa3b3" },
  scorpio:{ label:"Scorpio", color:"#173f5f" },
};

type Anchor = { id:string; period:string; metric:string; result:string; detail:string; source:string; confidence:string; quarters:number[]; families:Family[] };
const anchors: Anchor[] = [
  { id:"fy24-share", period:"FY 2024", metric:"Aries share of revenue", result:"85.3% · PASS", detail:"Management described Aries as approximately 85%–90% of 2024 revenue.", source:"Deutsche Bank Technology Conference · Aug 2024", confidence:"Medium", quarters:[0,1,2,3], families:["retimer","module","gearbox"] },
  { id:"fy25-growth", period:"FY 2025", metric:"Aries year-over-year growth", result:"70.0% · PASS", detail:"The model reproduces management's approximately 70% Aries growth comment.", source:"TD Cowen TMT Conference · May 2026", confidence:"High", quarters:[0,1,2,3,4,5,6,7], families:["retimer","module","gearbox"] },
  { id:"taurus", period:"FY 2025", metric:"Taurus revenue and mix", result:"$128M / 15.0% · PASS", detail:"Taurus produced over $100M and approximately 15%+ of revenue.", source:"Roth & Evercore conferences · 2026", confidence:"High", quarters:[4,5,6,7], families:["taurus"] },
  { id:"scorpio", period:"FY 2025", metric:"Scorpio P-Series mix", result:"15.0% · PASS", detail:"Scorpio P-Series represented approximately 15% of full-year revenue.", source:"2026 investor conferences", confidence:"High", quarters:[4,5,6,7], families:["scorpio"] },
  { id:"retimer-exit", period:"Q4 2025", metric:"Retimer-equivalent mix", result:"56.0% · PASS", detail:"Standalone retimers plus embedded IC value in modules land within the disclosed 55%–60% range.", source:"Roth Conference · Mar 2026", confidence:"High", quarters:[7], families:["retimer","module"] },
  { id:"q1-gen6", period:"Q1 2026", metric:"PCIe Gen 6 portfolio share", result:"34.5% · PASS", detail:"Gen 6 Aries revenue plus Scorpio exceeds one-third of company revenue.", source:"JPMorgan & Evercore conferences · 2026", confidence:"High", quarters:[8], families:["retimer","scorpio"] },
  { id:"q2-gen6", period:"Q2 2026", metric:"PCIe Gen 6 portfolio share", result:"51.0% · PASS", detail:"Gen 6 across Aries and Scorpio exceeds 50% of company revenue.", source:"Q2 2026 earnings call", confidence:"High", quarters:[9], families:["retimer","scorpio"] },
  { id:"module-mix", period:"Q2 2026", metric:"Aries module share", result:"10.0% · PASS", detail:"Smart cable modules equal the model's 10% Aries mix assumption.", source:"Model calibration", confidence:"Low–medium", quarters:[9], families:["module"] },
  { id:"gen6-retimer", period:"Q2 2026", metric:"Gen 6 share of standalone retimer", result:"30.0% · PASS", detail:"The refined Gen 6 standalone-retimer mix is 30%, keeping Gen 5 larger through Q2 2026.", source:"Management crossover timing + model", confidence:"Medium", quarters:[9], families:["retimer"] },
];

const fmt = (value:number) => `$${value.toFixed(value >= 100 ? 1 : 2)}M`;

export default function Home() {
  const [selectedIndex, setSelectedIndex] = useState(9);
  const [hovered, setHovered] = useState<{ q:number; family:Family } | null>(null);
  const [activeAnchor, setActiveAnchor] = useState<string | null>(null);
  const selected = quarters[selectedIndex];
  const anchor = anchors.find((a) => a.id === activeAnchor);
  const maxRevenue = 400;
  const genTotal = selected.retimer || 1;
  const gen4Pct = (selected.gen4 / genTotal) * 100;
  const gen5Pct = (selected.gen5 / genTotal) * 100;
  const gen6Pct = (selected.gen6 / genTotal) * 100;
  const retimerShare = selected.retimer / selected.total;
  const chartSummary = useMemo(() => `${selected.quarter}: ${fmt(selected.retimer)} standalone retimer IC revenue, ${(retimerShare*100).toFixed(1)}% of total revenue.`, [selected, retimerShare]);
  const isLifted = (q:number, family:Family) => Boolean(anchor && anchor.quarters.includes(q) && anchor.families.includes(family));

  return (
    <main className="site-shell">
      <header className="hero">
        <div><p className="eyebrow">ALAB REVENUE ATLAS</p><h1>The retimer engine inside Astera Labs</h1><p className="deck">An interactive reconstruction of quarterly revenue by product family—with standalone retimer ICs brought into sharp focus.</p></div>
        <div className="hero-stat"><strong>6.0×</strong><span>revenue expansion<br/>Q1&apos;24 → Q2&apos;26</span></div>
      </header>

      <section className="metric-strip" aria-label="Key metrics">
        <div><span>Latest reported revenue</span><strong>$392.4M</strong><small>Q2 2026</small></div>
        <div><span>Standalone retimer IC</span><strong>$184.8M</strong><small>47.1% of revenue</small></div>
        <div><span>Gen 6 within retimer IC</span><strong>30.0%</strong><small>$55.4M modeled</small></div>
        <div><span>Model integrity</span><strong>10 / 10</strong><small>quarters reconcile</small></div>
      </section>

      <section className="dashboard-card">
        <div className="chart-header"><div><p className="kicker">Quarterly revenue structure</p><h2>Retimer IC is the bright foundation</h2></div><p className="chart-instruction">Hover an orange block to inspect its generation mix. Hover an anchor below to lift the revenue it constrains.</p></div>
        <div className="viz-grid">
          <div className="stack-chart-wrap">
            <div className="axis-label">USD millions</div>
            <div className="chart-area">
              <div className="y-axis" aria-hidden="true">{[400,300,200,100,0].map(v => <span key={v} style={{bottom:`${(v/maxRevenue)*100}%`}}>{v}</span>)}</div>
              <div className="grid-lines" aria-hidden="true">{[0,25,50,75,100].map(v=><i key={v} style={{bottom:`${v}%`}} />)}</div>
              <div className="bars" role="img" aria-label="Stacked bar chart of quarterly ALAB revenue by product family">
                {quarters.map((q, qi) => (
                  <button className={`bar-column ${selectedIndex===qi ? "selected" : ""}`} key={q.quarter} onFocus={()=>setSelectedIndex(qi)} onClick={()=>setSelectedIndex(qi)} aria-label={`${q.quarter}, total ${fmt(q.total)}`}>
                    <span className="bar-total">{q.total.toFixed(0)}</span>
                    <span className="bar" style={{height:`${(q.total/maxRevenue)*100}%`}}>
                      {(Object.keys(familyMeta) as Family[]).map((family) => {
                        const value = q[family] as number;
                        return <span key={family} className={`segment ${family} ${hovered?.q===qi && hovered.family===family ? "segment-hover" : ""} ${isLifted(qi,family) ? "lifted" : ""}`} style={{flexGrow:value,background:familyMeta[family].color}} onMouseEnter={()=>{setHovered({q:qi,family});if(family==="retimer")setSelectedIndex(qi)}} onMouseLeave={()=>setHovered(null)} title={`${q.quarter} · ${familyMeta[family].label}: ${fmt(value)}`} />;
                      })}
                    </span>
                    <span className="quarter-label">{q.quarter.replace(" 20", " ’")}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="legend">{(Object.keys(familyMeta) as Family[]).map(f=><span key={f}><i style={{background:familyMeta[f].color}} />{familyMeta[f].label}</span>)}</div>
          </div>

          <aside className="retimer-detail" aria-live="polite">
            <div className="detail-topline"><span>Retimer IC detail</span><strong>{selected.quarter}</strong></div>
            <div className="pie-wrap"><div className="pie" style={{background:`conic-gradient(#ffd166 0 ${gen4Pct}%, #ff8a3d ${gen4Pct}% ${gen4Pct+gen5Pct}%, #d9272e ${gen4Pct+gen5Pct}% 100%)`}} aria-label={`Retimer mix: Gen 4 ${gen4Pct.toFixed(1)}%, Gen 5 ${gen5Pct.toFixed(1)}%, Gen 6 ${gen6Pct.toFixed(1)}%`}><div><strong>{fmt(selected.retimer)}</strong><span>{(retimerShare*100).toFixed(1)}% of total</span></div></div></div>
            <div className="gen-list">
              <div><i className="gen4"/><span><b>Gen 4 & below</b><small>{fmt(selected.gen4)}</small></span><strong>{gen4Pct.toFixed(1)}%</strong></div>
              <div><i className="gen5"/><span><b>Gen 5</b><small>{fmt(selected.gen5)}</small></span><strong>{gen5Pct.toFixed(1)}%</strong></div>
              <div><i className="gen6"/><span><b>Gen 6 & above</b><small>{fmt(selected.gen6)}</small></span><strong>{gen6Pct.toFixed(1)}%</strong></div>
            </div>
            <p className="detail-note">{chartSummary}</p>
          </aside>
        </div>
      </section>

      <section className="anchors-section">
        <div className="anchors-heading"><div><p className="kicker">Evidence map</p><h2>Anchors that discipline the reconstruction</h2></div><p>Move across the checks. Related revenue blocks rise in the chart, making each constraint visible rather than hiding it in footnotes.</p></div>
        <div className="anchor-grid">
          {anchors.map((a)=><article key={a.id} tabIndex={0} className={`anchor-card ${activeAnchor===a.id?"active":""}`} onMouseEnter={()=>setActiveAnchor(a.id)} onMouseLeave={()=>setActiveAnchor(null)} onFocus={()=>setActiveAnchor(a.id)} onBlur={()=>setActiveAnchor(null)}><div className="anchor-meta"><span>{a.period}</span><span>{a.confidence}</span></div><h3>{a.metric}</h3><strong className="anchor-result">{a.result}</strong><div className="anchor-reveal"><p>{a.detail}</p><small>{a.source}</small></div></article>)}
        </div>
      </section>

      <footer>
        <div><strong>Method</strong><p>Product-family estimates reconcile exactly to reported quarterly revenue. Retimer generation splits, market shares and module IC content are modeled from management clues and external calibration.</p></div>
        <div><strong>Reading convention</strong><p>Orange is standalone retimer IC revenue. All figures are USD millions. Estimated values are analytical reconstructions, not company-reported segment revenue.</p></div>
        <div className="source-stamp"><span>MODEL THROUGH</span><strong>Q2 2026</strong><small>Source workbook: ALAB revenue model</small></div>
      </footer>
    </main>
  );
}
