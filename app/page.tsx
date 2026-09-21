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
  { quarter:"Q2 2026", total:392.4, retimer:195, module:22.159091, gearbox:4.431818, taurus:49, leo:6.809091, scorpio:115, gen4:11, gen5:123, gen6:61 },
];

const familyMeta: Record<Family, { label:string; color:string }> = {
  retimer:{ label:"Standalone retimer IC", color:"#ff5a1f" },
  module:{ label:"Aries smart cable modules", color:"#e5b94e" },
  gearbox:{ label:"Aries gearboxes & other", color:"#b48d38" },
  taurus:{ label:"Taurus", color:"#4d8f8b" },
  leo:{ label:"Leo", color:"#8aa3b3" },
  scorpio:{ label:"Scorpio", color:"#173f5f" },
};

type Anchor = { id:string; period:string; metric:string; result:string; detail:string; source:string; sourceUrl:string; searchPhrase:string; confidence:string; quarters:number[]; families:Family[] };
const anchors: Anchor[] = [
  { id:"fy24-share", period:"FY 2024", metric:"Aries share of revenue", result:"85.3% · PASS", detail:"The reconstructed Aries mix sits inside management's 85%–90% range.", source:"Deutsche Bank Technology Conference · Aug 2024", sourceUrl:"https://stockanalysis.com/stocks/alab/transcripts/225343-deutsche-bank-technology-conference-2024/", searchPhrase:"85%-90% of your revenue", confidence:"Medium", quarters:[0,1,2,3], families:["retimer","module","gearbox"] },
  { id:"fy25-growth", period:"FY 2025", metric:"Aries year-over-year growth", result:"70.0% · PASS", detail:"The model reproduces management's approximately 70% Aries growth comment.", source:"TD Cowen TMT Conference · May 2026", sourceUrl:"https://stockanalysis.com/stocks/alab/transcripts/671903-td-cowen-s-54th-annual-technology-media-telecom-conference/", searchPhrase:"Aries portfolio grew by roughly 70% year-over-year", confidence:"High", quarters:[0,1,2,3,4,5,6,7], families:["retimer","module","gearbox"] },
  { id:"taurus", period:"FY 2025", metric:"Taurus revenue and mix", result:"$128M / 15.0% · PASS", detail:"The source anchors the 15% mix; $128M is that share applied to reported FY2025 revenue.", source:"Evercore Global TMT Conference · Jun 2026", sourceUrl:"https://stockanalysis.com/stocks/alab/transcripts/671933-2026-evercore-global-tmt-conference/", searchPhrase:"Last year, it was probably around 15% of total company revenue", confidence:"High", quarters:[4,5,6,7], families:["taurus"] },
  { id:"scorpio", period:"FY 2025", metric:"Scorpio P-Series mix", result:"15.0% · PASS", detail:"Scorpio P-Series represented approximately 15% of full-year revenue.", source:"Evercore Global TMT Conference · Jun 2026", sourceUrl:"https://stockanalysis.com/stocks/alab/transcripts/671933-2026-evercore-global-tmt-conference/", searchPhrase:"accounted for about 15% of total company revenue last year", confidence:"High", quarters:[4,5,6,7], families:["scorpio"] },
  { id:"retimer-exit", period:"Q4 2025", metric:"Retimer-equivalent mix", result:"56.0% · PASS", detail:"Standalone retimers plus embedded module IC value land within the disclosed 55%–60% exit range.", source:"Roth Conference · Mar 2026", sourceUrl:"https://stockanalysis.com/stocks/alab/transcripts/598337-the-38th-annual-roth-conference/", searchPhrase:"Exiting 2025, it was kind of down into the 55%-60% of revenue", confidence:"High", quarters:[7], families:["retimer","module"] },
  { id:"q1-gen6", period:"Q1 2026", metric:"PCIe Gen 6 portfolio share", result:"34.5% · PASS", detail:"Gen 6 Aries plus Scorpio exceeds the one-third reference point for Q1.", source:"Q2 2026 earnings call · Aug 2026", sourceUrl:"https://earningscalls.dev/transcripts/astera-labs-inc_alab_earnings_call_transcript_2026-08-04", searchPhrase:"up from one-third in Q1", confidence:"High", quarters:[8], families:["retimer","scorpio"] },
  { id:"q2-gen6", period:"Q2 2026", metric:"PCIe Gen 6 portfolio share", result:"50.1% · PASS", detail:"Gen 6 across Aries and Scorpio remains above 50% of company revenue after the retimer revision.", source:"Q2 2026 earnings call · Aug 2026", sourceUrl:"https://stockanalysis.com/stocks/alab/transcripts/660931-q2-2026/", searchPhrase:"representing more than 50% of our total revenue", confidence:"High", quarters:[9], families:["retimer","scorpio"] },
];

const fmt = (value:number) => `$${value.toFixed(value >= 100 ? 1 : 2)}M`;

export default function Home() {
  const [selectedIndex, setSelectedIndex] = useState(9);
  const [hovered, setHovered] = useState<{ q:number; family:Family } | null>(null);
  const [activeAnchor, setActiveAnchor] = useState<string | null>(null);
  const [copiedAnchor, setCopiedAnchor] = useState<string | null>(null);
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
        <div><span>Standalone retimer IC</span><strong>$195.0M</strong><small>49.7% of revenue</small></div>
        <div><span>Gen 6 within retimer IC</span><strong>31.3%</strong><small>$61.0M modeled</small></div>
        <div><span>Model integrity</span><strong>10 / 10</strong><small>quarters reconcile</small></div>
      </section>

      <div className="evidence-workspace">
      <section className="dashboard-card">
        <div className="chart-header"><div><p className="kicker">Quarterly revenue structure</p><h2>Retimer IC is the bright foundation</h2></div><p className="chart-instruction">Hover an orange block to inspect its generation mix. Hover an anchor beside the chart to lift the revenue it constrains.</p></div>
        <div className="viz-grid">
          <div className="stack-chart-wrap">
            <div className="axis-label">USD millions</div>
            <div className="chart-area">
              <div className="y-axis" aria-hidden="true">{[400,300,200,100,0].map(v => <span key={v} style={{bottom:`${(v/maxRevenue)*100}%`}}>{v}</span>)}</div>
              <div className="grid-lines" aria-hidden="true">{[0,25,50,75,100].map(v=><i key={v} style={{bottom:`${v}%`}} />)}</div>
              <div className="bars" role="img" aria-label="Stacked bar chart of quarterly ALAB revenue by product family">
                {quarters.map((q, qi) => (
                  <button className={`bar-column ${selectedIndex===qi ? "selected" : ""}`} key={q.quarter} onFocus={()=>setSelectedIndex(qi)} onClick={()=>setSelectedIndex(qi)} aria-label={`${q.quarter}, total ${fmt(q.total)}`}>
                    <span className="bar-total" style={{bottom:`calc(${(q.total/maxRevenue)*100}% + 8px)`}}>{q.total.toFixed(0)}</span>
                    <span className="bar" style={{height:`${(q.total/maxRevenue)*100}%`}}>
                      {(Object.keys(familyMeta) as Family[]).map((family) => {
                        const value = q[family] as number;
                        return <span key={family} data-quarter={q.quarter} data-family={family} className={`segment ${family} ${hovered?.q===qi && hovered.family===family ? "segment-hover" : ""} ${isLifted(qi,family) ? "lifted" : ""}`} style={{flex:`0 0 ${(value/q.total)*100}%`,background:familyMeta[family].color}} onMouseEnter={()=>{setHovered({q:qi,family});if(family==="retimer")setSelectedIndex(qi)}} onMouseLeave={()=>setHovered(null)} title={`${q.quarter} · ${familyMeta[family].label}: ${fmt(value)}`} />;
                      })}
                    </span>
                    <span className="quarter-label">{q.quarter.replace(" 20", " ’")}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="legend">{(Object.keys(familyMeta) as Family[]).map(f=><span key={f}><i style={{background:familyMeta[f].color}} />{familyMeta[f].label}</span>)}</div>
          </div>

          <aside className={`retimer-detail ${hovered?.family==="retimer"?"showing-data":"idle"}`} aria-live="polite">
            {hovered?.family!=="retimer" ? <div className="detail-idle"><span className="idle-mark">↗</span><p className="kicker">Retimer IC detail</p><h3>Hover an orange revenue block</h3><p>The generation mix for that quarter will appear here, split into Gen 4, Gen 5 and Gen 6.</p></div> : <>
            <div className="detail-topline"><span>Retimer IC detail</span><strong>{selected.quarter}</strong></div>
            <div className="pie-wrap"><div className="pie" style={{background:`conic-gradient(#ffd166 0 ${gen4Pct}%, #ff8a3d ${gen4Pct}% ${gen4Pct+gen5Pct}%, #d9272e ${gen4Pct+gen5Pct}% 100%)`}} aria-label={`Retimer mix: Gen 4 ${gen4Pct.toFixed(1)}%, Gen 5 ${gen5Pct.toFixed(1)}%, Gen 6 ${gen6Pct.toFixed(1)}%`}><div><strong>{fmt(selected.retimer)}</strong><span>{(retimerShare*100).toFixed(1)}% of total</span></div></div></div>
            <div className="gen-list">
              <div><i className="gen4"/><span><b>Gen 4 & below</b><small>{fmt(selected.gen4)}</small></span><strong>{gen4Pct.toFixed(1)}%</strong></div>
              <div><i className="gen5"/><span><b>Gen 5</b><small>{fmt(selected.gen5)}</small></span><strong>{gen5Pct.toFixed(1)}%</strong></div>
              <div><i className="gen6"/><span><b>Gen 6 & above</b><small>{fmt(selected.gen6)}</small></span><strong>{gen6Pct.toFixed(1)}%</strong></div>
            </div>
            <p className="detail-note">{chartSummary}</p>
            </>}
          </aside>
        </div>
      </section>

      <section className="anchors-section" aria-label="Evidence anchors">
        <div className="anchors-heading"><div><p className="kicker">Evidence map</p><h2>Anchor checks</h2></div><p>Hover to lift related revenue. Open any check for its transcript; copy the phrase to find the exact passage.</p></div>
        <div className="anchor-list">
          {anchors.map((a)=><article key={a.id} className={`anchor-row ${activeAnchor===a.id?"active":""}`} onMouseEnter={()=>setActiveAnchor(a.id)} onMouseLeave={()=>setActiveAnchor(null)} onFocus={()=>setActiveAnchor(a.id)} onBlur={(e)=>{if(!e.currentTarget.contains(e.relatedTarget))setActiveAnchor(null)}}>
            <a className="anchor-link" href={a.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Open source for ${a.metric}`}>
              <div className="anchor-line"><span>{a.period}</span><strong>{a.result}</strong></div><h3>{a.metric}</h3>
              <div className="anchor-detail"><p>{a.detail}</p><small>{a.source} ↗</small></div>
            </a>
            <div className="search-phrase"><code>{a.searchPhrase}</code><button type="button" onClick={()=>{navigator.clipboard.writeText(a.searchPhrase);setCopiedAnchor(a.id);window.setTimeout(()=>setCopiedAnchor(null),1600)}} aria-label={`Copy search phrase for ${a.metric}`}>{copiedAnchor===a.id?"Copied":"Copy phrase"}</button></div>
          </article>)}
        </div>
      </section>
      </div>

      <footer>
        <div><strong>Method</strong><p>Product-family estimates reconcile exactly to reported quarterly revenue. Retimer generation splits, market shares and module IC content are modeled from management clues and external calibration.</p></div>
        <div><strong>Reading convention</strong><p>Orange is standalone retimer IC revenue. All figures are USD millions. Estimated values are analytical reconstructions, not company-reported segment revenue.</p></div>
        <div className="source-stamp"><span>MODEL THROUGH</span><strong>Q2 2026</strong><small>Source workbook: ALAB revenue model</small></div>
      </footer>
    </main>
  );
}
