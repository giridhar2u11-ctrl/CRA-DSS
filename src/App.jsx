import { useState } from "react";

const BASE = {
  NHW:     { I:{c1:1.7,c2:4.9}, II:{c1:7.4,c2:4.8}, III:{c1:22.5,c2:5.5}, IV:{c1:62.4,c2:6.0} },
  NHB:     { I:{c1:3.2,c2:6.1}, II:{c1:11.8,c2:6.5}, III:{c1:24.1,c2:6.8}, IV:{c1:66.1,c2:6.7} },
  Hispanic:{ I:{c1:2.1,c2:3.3}, II:{c1:7.9,c2:3.6},  III:{c1:23.1,c2:3.9}, IV:{c1:64.2,c2:4.1} },
  NHAPI:   { I:{c1:1.4,c2:2.5}, II:{c1:6.2,c2:2.7},  III:{c1:20.1,c2:3.0}, IV:{c1:58.3,c2:3.2} },
  NHAIAN:  { I:{c1:2.8,c2:6.5}, II:{c1:9.4,c2:7.1},  III:{c1:25.8,c2:7.6}, IV:{c1:64.5,c2:7.9} },
};
const ST = { a:-1.5, b:-0.2, c:5.8, d:14.2 };

function ageAdj(age) {
  if (!age || age < 20 || age > 90) return null;
  return +((age - 57) * 0.14).toFixed(2);
}

const EQ_ROWS = [
  { race:"NHW",     label:"Non-Hispanic White",          dft:4.9,  gap:0.000,  badge:"Well-served", bb:"rgba(16,185,129,0.15)", bc:"#10b981", barCol:"#10b981" },
  { race:"NHB",     label:"Non-Hispanic Black",           dft:6.1,  gap:-0.034, badge:"Equity gap",  bb:"rgba(249,115,22,0.15)", bc:"#f97316", barCol:"#f97316" },
  { race:"Hispanic",label:"Hispanic",                    dft:3.3,  gap:-0.006, badge:"Well-served", bb:"rgba(16,185,129,0.15)", bc:"#10b981", barCol:"#10b981" },
  { race:"NHAPI",   label:"NH Asian / Pacific Islander", dft:2.5,  gap:0.014,  badge:"Well-served", bb:"rgba(16,185,129,0.15)", bc:"#10b981", barCol:"#10b981" },
  { race:"NHAIAN",  label:"NH American Indian / AN",     dft:6.5,  gap:-0.071, badge:"Equity gap",  bb:"rgba(239,68,68,0.15)",  bc:"#ef4444", barCol:"#ef4444" },
];

const HOW = {
  pt: [
    { title:"Cancer risk",       body:"Estimated share of similar patients who experienced cancer-specific death within 5 years of diagnosis." },
    { title:"Other health risks",body:"Estimated share who died from other causes (e.g. heart disease, diabetes) within 5 years. Standard tools do not show this." },
    { title:"Survival patterns", body:"How other-cause risk compares across racial and ethnic groups in the national registry." },
  ],
  cl: [
    { title:"CIF₁",              body:"Cumulative incidence of cancer-specific death at T=60 months. RSF model, M1 AUC-PR=0.480." },
    { title:"CIF₂",              body:"Cumulative incidence of other-cause death at T=60 months. Top predictor: age_dx (Gini=0.303, M2:M1=3.4:1). M2 AUC-PR=0.130." },
    { title:"Decision regions",  body:"R1: CIF₁/CIF₂ ≥ 3  ·  R2: |CIF₁−CIF₂| ≤ 2%  ·  R3: CIF₂ > CIF₁ and CIF₂ ≥ 5%." },
  ],
};

function Alert({ show, type, children }) {
  if (!show) return null;
  const s = {
    warn:   { bg:"rgba(245,158,11,0.1)",  border:"rgba(245,158,11,0.3)",  color:"#f59e0b" },
    success:{ bg:"rgba(16,185,129,0.1)",  border:"rgba(16,185,129,0.3)",  color:"#10b981" },
  }[type];
  return (
    <div style={{ borderRadius:6, padding:"8px 10px", fontSize:11, marginTop:8, lineHeight:1.5, background:s.bg, border:`1px solid ${s.border}`, color:s.color }}>
      {children}
    </div>
  );
}

export default function App() {
  const [mode,    setMode]    = useState("patient");
  const [age,     setAge]     = useState("");
  const [race,    setRace]    = useState("NHB");
  const [stage,   setStage]   = useState("III");
  const [subtype, setSubtype] = useState("a");

  const pt    = mode === "patient";
  const adj   = ageAdj(parseInt(age));
  const valid = adj !== null;
  const base  = BASE[race][stage];
  const c1    = valid ? Math.max(0.1, +(base.c1 + (ST[subtype]||0)).toFixed(1)) : null;
  const c2    = valid ? Math.max(0.1, +(base.c2 + adj).toFixed(1)) : null;

  let regLabel = "—", regColor = "#6b7280";
  if (valid) {
    if      (c1>=10 && c1/Math.max(c2,0.1)>=3) { regLabel="R1 — Cancer-dominant";    regColor="#3b82f6"; }
    else if (Math.abs(c1-c2)<=2)                { regLabel="R2 — Competing parity";   regColor="#f59e0b"; }
    else if (c2>=5 && c2>c1)                     { regLabel="R3 — Competing-dominant"; regColor="#ef4444"; }
  }

  const panelSty  = (ex={}) => ({ background:"#111827", border:"1px solid #1e2f4a", borderRadius:10, padding:14, ...ex });
  const phSty     = (c="#6b7280") => ({ fontSize:10, textTransform:"uppercase", letterSpacing:"1px", marginBottom:12, paddingBottom:8, borderBottom:"1px solid #1e2f4a", color:c });
  const selSty    = { width:"100%", background:"#1a2338", border:"1px solid #1e2f4a", color:"#f1f5f9", padding:"7px 9px", borderRadius:6, fontSize:12, outline:"none", marginBottom:8, cursor:"pointer" };
  const inputSty  = { ...selSty, border:"1px solid #2563eb", fontSize:13, marginBottom:4 };
  const statSty   = { background:"#1a2338", borderRadius:6, padding:10 };
  const togSty    = (on) => ({ padding:"4px 12px", borderRadius:15, border:"none", cursor:"pointer", fontSize:11, fontWeight:600, background:on?"#2563eb":"transparent", color:on?"#fff":"#6b7280" });
  const flSty     = { fontSize:10, color:"#6b7280", marginBottom:3 };

  return (
    <div style={{ background:"#0b1120", color:"#f1f5f9", fontFamily:"'Segoe UI',system-ui,sans-serif", minHeight:"100vh", padding:16 }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14, paddingBottom:12, borderBottom:"1px solid #1e2f4a" }}>
        <div style={{ display:"flex", alignItems:"center", gap:9 }}>
          <div style={{ width:28, height:28, borderRadius:6, background:"linear-gradient(135deg,#2563eb,#3b82f6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#fff" }}>CR</div>
          <div>
            <div style={{ fontSize:13, fontWeight:600 }}>CRA-DSS</div>
            <div style={{ fontSize:9, color:"#6b7280" }}>
              {pt ? "Understanding your breast cancer survival outlook" : "Competing Risk-Aware Decision Support System"}
            </div>
          </div>
        </div>
        <div style={{ display:"flex", gap:4, background:"#1a2338", border:"1px solid #1e2f4a", borderRadius:20, padding:"3px 5px" }}>
          <button style={togSty(pt)}  onClick={() => setMode("patient")}>Patient</button>
          <button style={togSty(!pt)} onClick={() => setMode("clinician")}>Clinician</button>
        </div>
      </div>

      {/* Layout */}
      <div style={{ display:"grid", gridTemplateColumns:"210px 1fr", gap:12 }}>

        {/* LEFT */}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <div style={panelSty()}>
            <div style={phSty()}>{pt ? "About you" : "Patient profile"}</div>

            <div style={flSty}>{pt ? "Your age" : "Age at diagnosis"}</div>
            <input type="number" min="20" max="90" placeholder={pt?"e.g. 58":"20–90"} value={age} onChange={e=>setAge(e.target.value)} style={inputSty} />
            <div style={{ fontSize:10, color:"#4b5563", marginBottom:10 }}>{pt ? "Type your age in years" : "Patient age at diagnosis"}</div>

            <div style={flSty}>{pt ? "Your race / ethnicity" : "Race / Ethnicity"}</div>
            <select style={selSty} value={race} onChange={e=>setRace(e.target.value)}>
              <option value="NHW">Non-Hispanic White</option>
              <option value="NHB">Non-Hispanic Black</option>
              <option value="Hispanic">Hispanic</option>
              <option value="NHAPI">NH Asian / PI</option>
              <option value="NHAIAN">NH Amer. Indian / AN</option>
            </select>

            <div style={flSty}>{pt ? "Cancer stage" : "AJCC Stage"}</div>
            <select style={selSty} value={stage} onChange={e=>setStage(e.target.value)}>
              <option value="I">Stage I — Early</option>
              <option value="II">Stage II</option>
              <option value="III">Stage III</option>
              <option value="IV">Stage IV — Metastatic</option>
            </select>

            <div style={flSty}>{pt ? "Tumour type" : "Molecular Subtype"}</div>
            <select style={selSty} value={subtype} onChange={e=>setSubtype(e.target.value)}>
              <option value="a">HR+/HER2−</option>
              <option value="b">HR+/HER2+</option>
              <option value="c">HR−/HER2+</option>
              <option value="d">Triple-Negative (TNBC)</option>
            </select>
          </div>

          <div style={panelSty({ flex:1 })}>
            <div style={phSty("#3b82f6")}>{pt ? "How to read this tool" : "Technical reference"}</div>
            {HOW[pt?"pt":"cl"].map(({ title, body }) => (
              <div key={title} style={{ marginBottom:13 }}>
                <div style={{ fontSize:11, fontWeight:600, color:"#f1f5f9", marginBottom:3 }}>{title}</div>
                <div style={{ fontSize:11, color:"#94a3b8", lineHeight:1.7 }}>{body}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>

          {/* Risk estimates */}
          <div style={panelSty({ borderColor:"#2563eb", borderWidth:1.5 })}>
            <div style={phSty("#3b82f6")}>{pt ? "5-year risk estimates" : "CRA-DSS output"}</div>

            {pt && (
              <div style={{ fontSize:11, color:"#6b7280", marginBottom:10, lineHeight:1.5 }}>
                Based on <strong style={{ color:"#f1f5f9" }}>573,949</strong> similar patients in a national cancer registry.
              </div>
            )}

            {!valid ? (
              <div style={{ fontSize:12, color:"#4b5563", fontStyle:"italic" }}>
                {pt ? "Enter your age to see estimates." : "Enter patient age to calculate risk estimates."}
              </div>
            ) : (
              <>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:10 }}>
                  <div style={statSty}>
                    <div style={{ fontSize:9, color:"#6b7280", textTransform:"uppercase", letterSpacing:"1px", marginBottom:2 }}>
                      {pt ? "Cancer risk" : "Cancer mortality (CIF₁)"}
                    </div>
                    <div style={{ fontSize:22, fontWeight:600, lineHeight:1 }}>{c1.toFixed(1)}%</div>
                    <div style={{ fontSize:10, color:"#6b7280", marginTop:3 }}>at 60 months</div>
                  </div>
                  <div style={statSty}>
                    <div style={{ fontSize:9, color:"#6b7280", textTransform:"uppercase", letterSpacing:"1px", marginBottom:2 }}>
                      {pt ? "Other health risks" : "Other-cause mortality (CIF₂)"}
                    </div>
                    <div style={{ fontSize:22, fontWeight:600, lineHeight:1, color:c2>=5?"#f59e0b":"#10b981" }}>{c2.toFixed(1)}%</div>
                    <div style={{ fontSize:10, color:"#6b7280", marginTop:3 }}>at 60 months</div>
                  </div>
                </div>

                <div style={{ fontSize:10, color:"#4b5563", fontStyle:"italic" }}>
                  {pt ? "Standard tools show only cancer risk — other-cause risk not shown"
                      : "Current standard: single-outcome DSS — CIF₂ not surfaced to clinician"}
                </div>

                <Alert show={c2>=8} type="warn">
                  {pt ? "⚠ Other health risk estimate is elevated for this profile." : "⚠ CIF₂ ≥ 8% — competing mortality is clinically elevated."}
                </Alert>
                <Alert show={stage==="I" && c2>c1} type="warn">
                  {pt ? "⚠ Other health risk estimate exceeds cancer risk for this profile." : "⚠ Stage I paradox — CIF₂ exceeds CIF₁."}
                </Alert>
                <Alert show={c2<5} type="success">
                  {pt ? "Other health risk estimate is below the 5% reference threshold." : "CIF₂ < 5% — below DFT threshold."}
                </Alert>

                {!pt && (
                  <div style={{ marginTop:10, fontSize:10, color:"#6b7280" }}>
                    Decision region: <strong style={{ color:regColor }}>{regLabel}</strong>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Survival patterns */}
          <div style={panelSty({ borderColor:"rgba(239,68,68,0.35)", flex:1 })}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, paddingBottom:8, borderBottom:"1px solid #1e2f4a" }}>
              <div style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"1px", color:"#ef4444" }}>
                {pt ? "Survival patterns by group" : "Equity audit"}
              </div>
              <div style={{ fontSize:10, color:"#6b7280" }}>
                {pt ? "Other-cause risk by racial / ethnic group" : "M2 AUC-ROC gap vs NHW reference · Bootstrap 95% CI"}
              </div>
            </div>

            {EQ_ROWS.map(row => {
              const selected = row.race === race;
              const pct = Math.min((row.dft / 8) * 100, 100).toFixed(0);
              return (
                <div key={row.race} style={{
                  marginBottom: selected ? 10 : 14,
                  ...(selected ? { background:"#1a2338", borderRadius:8, padding:"8px 10px", margin:"0 -10px 10px" } : {}),
                }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
                    <span style={{ fontSize:12, fontWeight:selected?700:500, color:selected?"#f1f5f9":"#94a3b8" }}>
                      {pt ? row.label : row.race}
                    </span>
                    <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                      {!pt && (
                        <span style={{ fontSize:11, fontFamily:"monospace", color:row.barCol, fontWeight:600 }}>
                          {row.gap>=0?"+":""}{row.gap.toFixed(3)}
                        </span>
                      )}
                      <span style={{ fontSize:9, padding:"2px 7px", borderRadius:10, fontWeight:600, background:row.bb, color:row.bc }}>
                        {row.badge}
                      </span>
                    </div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ fontSize:10, color:"#6b7280", flexShrink:0, width:pt?120:90 }}>
                      {pt ? "Other-cause risk" : "δ (DFT)"}:{" "}
                      <strong style={{ color:"#f1f5f9" }}>{row.dft}%</strong>
                    </div>
                    <div style={{ flex:1, height:8, background:"#0b1120", borderRadius:4, overflow:"hidden" }}>
                      <div style={{ width:`${pct}%`, height:"100%", background:row.barCol, borderRadius:4, transition:"width 0.4s ease" }} />
                    </div>
                    {!pt && (
                      <div style={{ fontSize:10, color:row.barCol, fontFamily:"monospace", fontWeight:600, flexShrink:0, width:50 }}>
                        {row.gap>=0?"+":""}{row.gap.toFixed(3)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop:10, fontSize:10, color:"#4b5563", textAlign:"center", lineHeight:1.5, padding:"8px 0" }}>
        These are population-level estimates for research and educational purposes only. Not a personal diagnosis or medical advice. Always consult a qualified healthcare professional.
      </div>
    </div>
  );
}
