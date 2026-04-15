import { useState, useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const ASSETS = [
  { key: "asx200", label: "ASX 200", short: "ASX 200", r: 0.091, color: "#f43f5e", bg: "#fff1f2" },
  { key: "au_bonds", label: "Aussie Bonds", short: "AU Bonds", r: 0.055, color: "#fb923c", bg: "#fff7ed" },
  { key: "us_large_cap", label: "U.S. Large Cap", short: "Large cap", r: 0.102, color: "#6366f1", bg: "#eef2ff" },
  { key: "us_small_cap", label: "U.S. Small Cap", short: "Small cap", r: 0.117, color: "#8b5cf6", bg: "#f5f3ff" },
  { key: "intl_stocks", label: "Int'l Stocks", short: "Int'l", r: 0.082, color: "#06b6d4", bg: "#ecfeff" },
  { key: "us_bonds", label: "U.S. Bonds", short: "US Bonds", r: 0.052, color: "#10b981", bg: "#ecfdf5" },
  { key: "reits", label: "REITs", short: "REITs", r: 0.094, color: "#f59e0b", bg: "#fffbeb" },
  { key: "gold", label: "Gold", short: "Gold", r: 0.073, color: "#ca8a04", bg: "#fef7ed" },
  { key: "cash", label: "Cash / Savings", short: "Cash", r: 0.034, color: "#94a3b8", bg: "#f8fafc" },
];

const INF = 0.03;
const fmt = (n) => n >= 1e6 ? "$" + (n/1e6).toFixed(1) + "M" : n >= 1e3 ? "$" + (n/1e3).toFixed(1) + "K" : "$" + n.toFixed(0);
const full = (n) => "$" + Math.round(n).toLocaleString("en-US");

function grow(pv, rate, yrs) {
  const d = [];
  let v = pv;
  for (let y = 0; y <= yrs; y++) {
    d.push({ year: y, nom: v, real: v / Math.pow(1 + INF, y) });
    v *= (1 + rate);
  }
  return d;
}

function Stat({ label, value, sub, accent, icon }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 20,
      padding: "20px 22px",
      flex: "1 1 140px",
      minWidth: 0,
      boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.03)",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: -8, right: -8, width: 48, height: 48,
        borderRadius: "50%", background: accent || "#f0f0f0", opacity: 0.1,
      }} />
      <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
        {icon && <span style={{ marginRight: 4 }}>{icon}</span>}{label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: accent || "#1f2937", letterSpacing: "-0.02em", lineHeight: 1.1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#b0b7c3", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export default function App() {
  const [str, setStr] = useState("1000");
  const [asset, setAsset] = useState("asx200");
  const [cmp, setCmp] = useState("");
  const [years, setYears] = useState(20);
  const [inf, setInf] = useState(false);
  const [hoveredAsset, setHoveredAsset] = useState(null);

  const amt = Math.max(0, parseFloat(str.replace(/,/g, "")) || 0);
  const sel = ASSETS.find(a => a.key === asset);
  const cmpA = ASSETS.find(a => a.key === cmp) || null;
  const vk = inf ? "real" : "nom";

  const pri = useMemo(() => grow(amt, sel.r, years), [amt, sel.r, years]);
  const sec = useMemo(() => cmpA ? grow(amt, cmpA.r, years) : null, [amt, cmpA, years]);

  const fv = pri[pri.length - 1][vk];
  const growth = fv - amt;
  const mult = amt > 0 ? (fv / amt).toFixed(1) : "—";
  const dbl = sel.r > 0 ? (72 / (sel.r * 100)).toFixed(1) : "—";

  const chartData = useMemo(() => pri.map((d, i) => {
    const pt = { year: d.year, [sel.label]: d[vk] };
    if (sec) pt[cmpA.label] = sec[i][vk];
    return pt;
  }), [pri, sec, sel, cmpA, vk]);

  const oppCost = sec ? Math.abs(pri[pri.length - 1][vk] - sec[sec.length - 1][vk]) : null;

  return (
    <div style={{
      fontFamily: "'Plus Jakarta Sans', 'DM Sans', sans-serif",
      maxWidth: 700,
      margin: "0 auto",
      color: "#1f2937",
      lineHeight: 1.5,
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <style>{`
        input[type=range] { -webkit-appearance: none; height: 6px; border-radius: 3px; background: #e5e7eb; outline: none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 2px 8px rgba(99,102,241,0.3), 0 0 0 3px ${sel.color}; cursor: pointer; transition: box-shadow 0.2s; }
        input[type=range]::-webkit-slider-thumb:hover { box-shadow: 0 2px 12px rgba(99,102,241,0.4), 0 0 0 4px ${sel.color}; }
        select { -webkit-appearance: none; -moz-appearance: none; appearance: none; background-image: url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%239ca3af' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease-out both; }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: 36 }} className="fade-up">
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "linear-gradient(135deg, #eef2ff 0%, #faf5ff 50%, #fff7ed 100%)",
          borderRadius: 100, padding: "6px 16px", marginBottom: 14,
          fontSize: 12, fontWeight: 600, color: "#6366f1", letterSpacing: "0.02em",
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1" }} />
          Opportunity cost calculator
        </div>
        <h1 style={{
          fontSize: 32, fontWeight: 800, letterSpacing: "-0.035em", margin: "0 0 6px",
          background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 40%, #c026d3 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          lineHeight: 1.15,
        }}>
          What if you invested it instead?
        </h1>
        <p style={{ fontSize: 15, color: "#9ca3af", margin: 0, fontWeight: 450 }}>
          Enter what you're about to spend. See what it could grow to.
        </p>
      </div>

      {/* Amount input */}
      <div className="fade-up" style={{
        background: "#fff",
        borderRadius: 24,
        padding: "28px 32px",
        marginBottom: 20,
        boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.03)",
      }}>
        <label style={{
          fontSize: 11, fontWeight: 700, color: "#c4b5fd",
          textTransform: "uppercase", letterSpacing: "0.1em",
        }}>
          Purchase price
        </label>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
          <span style={{ fontSize: 36, fontWeight: 800, color: "#d8b4fe" }}>$</span>
          <input
            type="text" inputMode="decimal" value={str}
            onChange={e => setStr(e.target.value)} placeholder="0"
            style={{
              fontSize: 48, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace",
              border: "none", outline: "none", width: "100%", background: "transparent",
              letterSpacing: "-0.03em", color: "#1f2937",
            }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div>
          <label style={labelStyle}>Invest in</label>
          <select value={asset} onChange={e => setAsset(e.target.value)} style={selectStyle}>
            {ASSETS.map(a => <option key={a.key} value={a.key}>{a.label} ({(a.r * 100).toFixed(1)}%)</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Compare with</label>
          <select value={cmp} onChange={e => setCmp(e.target.value)} style={selectStyle}>
            <option value="">None</option>
            {ASSETS.filter(a => a.key !== asset).map(a => <option key={a.key} value={a.key}>{a.label} ({(a.r * 100).toFixed(1)}%)</option>)}
          </select>
        </div>
      </div>

      {/* Slider */}
      <div className="fade-up" style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <label style={labelStyle}>Time horizon</label>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
            <span style={{
              fontSize: 28, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace",
              color: sel.color, lineHeight: 1,
            }}>{years}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>years</span>
          </div>
        </div>
        <input type="range" min={1} max={50} value={years} onChange={e => setYears(+e.target.value)} style={{ width: "100%" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#d1d5db", fontWeight: 500, marginTop: 4, padding: "0 2px" }}>
          {[1, 10, 20, 30, 40, 50].map(n => <span key={n}>{n}</span>)}
        </div>
      </div>

      {/* Inflation toggle */}
      <label className="fade-up" style={{
        display: "inline-flex", alignItems: "center", gap: 12, cursor: "pointer",
        fontSize: 13, fontWeight: 600, color: "#6b7280", marginBottom: 32,
        userSelect: "none", padding: "10px 18px",
        background: inf ? `${sel.color}08` : "#f9fafb",
        borderRadius: 14, transition: "all 0.2s",
      }}>
        <div onClick={() => setInf(!inf)} style={{
          width: 44, height: 24, borderRadius: 12, position: "relative",
          background: inf ? `linear-gradient(135deg, ${sel.color}, ${sel.color}cc)` : "#e5e7eb",
          transition: "background 0.3s", cursor: "pointer", flexShrink: 0,
          boxShadow: inf ? `0 2px 8px ${sel.color}33` : "none",
        }}>
          <div style={{
            width: 20, height: 20, borderRadius: "50%", background: "#fff",
            position: "absolute", top: 2, left: inf ? 22 : 2,
            transition: "left 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
            boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
          }} />
        </div>
        Adjust for inflation (3% p.a.)
      </label>

      {/* Stats */}
      <div className="fade-up" style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
        <Stat label="Future value" value={full(fv)} sub={inf ? "in today's dollars" : "nominal"} accent={sel.color} icon="✦" />
        <Stat label="Growth" value={amt > 0 ? `${mult}×` : "—"} sub={amt > 0 ? `+${full(growth)}` : "enter an amount"} accent="#10b981" icon="↑" />
        <Stat label="Doubles every" value={`${dbl} yrs`} sub="Rule of 72" icon="◎" />
      </div>

      {/* Opportunity cost callout */}
      {oppCost !== null && oppCost > 0 && (
        <div className="fade-up" style={{
          background: pri[pri.length - 1][vk] > sec[sec.length - 1][vk]
            ? "linear-gradient(135deg, #fef2f2, #fff1f2)"
            : "linear-gradient(135deg, #ecfdf5, #f0fdf4)",
          borderRadius: 18, padding: "16px 22px", marginBottom: 22,
          fontSize: 14, fontWeight: 600,
          color: pri[pri.length - 1][vk] > sec[sec.length - 1][vk] ? "#be123c" : "#059669",
          boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
        }}>
          <span style={{ marginRight: 6 }}>{pri[pri.length - 1][vk] > sec[sec.length - 1][vk] ? "📉" : "📈"}</span>
          Choosing {cmpA.label} over {sel.label}{" "}
          {pri[pri.length - 1][vk] > sec[sec.length - 1][vk] ? "costs" : "saves"} you{" "}
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{full(oppCost)}</span> over {years} years.
        </div>
      )}

      {/* Chart */}
      <div className="fade-up" style={{
        background: "#fff",
        borderRadius: 24,
        boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.03)",
        padding: "24px 12px 12px 0",
        marginBottom: 22,
      }}>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData} margin={{ top: 8, right: 20, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={sel.color} stopOpacity={0.2} />
                <stop offset="60%" stopColor={sel.color} stopOpacity={0.05} />
                <stop offset="100%" stopColor={sel.color} stopOpacity={0} />
              </linearGradient>
              {cmpA && <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={cmpA.color} stopOpacity={0.12} />
                <stop offset="100%" stopColor={cmpA.color} stopOpacity={0} />
              </linearGradient>}
            </defs>
            <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#d1d5db", fontWeight: 500 }} tickFormatter={v => `${v}y`} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#d1d5db", fontWeight: 500 }} tickFormatter={fmt} width={55} />
            <Tooltip
              contentStyle={{
                background: "#fff", borderRadius: 14, fontSize: 12, fontWeight: 600, border: "none",
                boxShadow: "0 8px 30px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)",
              }}
              formatter={v => [full(v)]} labelFormatter={v => `Year ${v}`}
              cursor={{ stroke: sel.color, strokeWidth: 1, strokeDasharray: "4 4", strokeOpacity: 0.3 }}
            />
            <Area type="monotone" dataKey={sel.label} stroke={sel.color} strokeWidth={3} fill="url(#g1)" dot={false}
              activeDot={{ r: 5, strokeWidth: 3, fill: "#fff", stroke: sel.color }} />
            {cmpA && <Area type="monotone" dataKey={cmpA.label} stroke={cmpA.color} strokeWidth={2} strokeDasharray="8 4" fill="url(#g2)" dot={false}
              activeDot={{ r: 4, strokeWidth: 2, fill: "#fff", stroke: cmpA.color }} />}
            {cmpA && <Legend wrapperStyle={{ fontSize: 12, fontWeight: 500, paddingTop: 12 }} />}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* All assets at a glance */}
      {amt > 0 && (
        <div className="fade-up" style={{
          background: "#fff",
          borderRadius: 22,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 1px rgba(0,0,0,0.03)",
          overflow: "hidden",
          marginBottom: 24,
        }}>
          <div style={{
            padding: "14px 22px", fontSize: 11, fontWeight: 700, color: "#9ca3af",
            textTransform: "uppercase", letterSpacing: "0.08em",
            borderBottom: "1px solid #f3f4f6",
          }}>
            {full(amt)} across all asset classes · {years} years
          </div>
          {ASSETS.map((a, i) => {
            const v = amt * Math.pow(1 + a.r, years);
            const val = inf ? v / Math.pow(1 + INF, years) : v;
            const pct = ((val / amt - 1) * 100).toFixed(0);
            const maxV = amt * Math.pow(1 + 0.117, years);
            const bar = Math.max(4, (val / (inf ? maxV / Math.pow(1 + INF, years) : maxV)) * 100);
            const isActive = a.key === asset;
            const isHovered = a.key === hoveredAsset;
            return (
              <div key={a.key}
                onClick={() => setAsset(a.key)}
                onMouseEnter={() => setHoveredAsset(a.key)}
                onMouseLeave={() => setHoveredAsset(null)}
                style={{
                  display: "flex", alignItems: "center", gap: 14, padding: "12px 22px",
                  cursor: "pointer",
                  borderBottom: i < ASSETS.length - 1 ? "1px solid #f9fafb" : "none",
                  background: isActive ? a.bg : isHovered ? "#fafafa" : "transparent",
                  transition: "all 0.2s",
                }}
              >
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: isActive ? a.color : "#e5e7eb",
                  boxShadow: isActive ? `0 0 0 3px ${a.color}22` : "none",
                  transition: "all 0.2s", flexShrink: 0,
                }} />
                <div style={{
                  width: 76, fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? a.color : "#6b7280",
                  flexShrink: 0, transition: "all 0.2s",
                }}>
                  {a.short}
                </div>
                <div style={{ flex: 1, height: 8, background: "#f3f4f6", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{
                    width: `${bar}%`, height: "100%",
                    background: `linear-gradient(90deg, ${a.color}bb, ${a.color})`,
                    borderRadius: 4, transition: "width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }} />
                </div>
                <div style={{
                  width: 90, textAlign: "right", fontSize: 14,
                  fontWeight: 700, fontFamily: "'JetBrains Mono', monospace",
                  color: isActive ? "#1f2937" : "#6b7280", flexShrink: 0,
                  transition: "color 0.2s",
                }}>
                  {fmt(val)}
                </div>
                <div style={{
                  width: 54, textAlign: "right", fontSize: 12,
                  fontWeight: 600, flexShrink: 0,
                  color: "#10b981",
                  background: "#ecfdf5",
                  borderRadius: 8, padding: "2px 8px",
                }}>
                  +{pct}%
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <p className="fade-up" style={{
        fontSize: 11, color: "#d1d5db", textAlign: "center", lineHeight: 1.7,
        maxWidth: 440, margin: "0 auto", fontWeight: 450,
      }}>
        Based on historical average annual returns. ASX 200 and Aussie Bonds sourced from Vanguard/Bloomberg AusBond indices. Past performance doesn't guarantee future results. Not financial advice.
      </p>
    </div>
  );
}

const labelStyle = {
  fontSize: 11, fontWeight: 700, color: "#c4b5fd",
  textTransform: "uppercase", letterSpacing: "0.08em",
  display: "block", marginBottom: 8,
};

const selectStyle = {
  width: "100%", padding: "12px 36px 12px 16px",
  border: "none", borderRadius: 14,
  fontSize: 13, fontWeight: 600, outline: "none",
  background: "#f9fafb", cursor: "pointer",
  color: "#374151", transition: "all 0.2s",
  boxShadow: "0 0 0 1px rgba(0,0,0,0.04)",
};
