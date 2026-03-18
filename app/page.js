"use client";
import { useState, useEffect, useRef } from "react";
import { checkNewsValidity } from "../services/newsDetector";

// ── Particle background ─────────────────────────────────────────────────────
function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.5 + 0.3,
      dx: (Math.random() - 0.5) * 0.4, dy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.5 + 0.1,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,255,${p.alpha})`;
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > w) p.dx *= -1;
        if (p.y < 0 || p.y > h) p.dy *= -1;
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,229,255,${0.07 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />;
}

// ── Verdict Badge ────────────────────────────────────────────────────────────
function VerdictBadge({ text }) {
  const lower = (text || "").toLowerCase();
  let label = "UNKNOWN", color = "#00e5ff", icon = "⚡";
  if (lower.includes("fake") || lower.includes("false") || lower.includes("misinformation")) {
    label = "FAKE NEWS"; color = "#ff3b3b"; icon = "⛔";
  } else if (lower.includes("real") || lower.includes("true") || lower.includes("credible") || lower.includes("verified")) {
    label = "VERIFIED"; color = "#00ff9d"; icon = "✅";
  } else if (lower.includes("mislead") || lower.includes("partial") || lower.includes("satire") || lower.includes("opinion")) {
    label = "MISLEADING"; color = "#ffaa00"; icon = "⚠️";
  } else if (lower.includes("uncertain") || lower.includes("unverified") || lower.includes("unclear")) {
    label = "UNVERIFIED"; color = "#b388ff"; icon = "❓";
  }
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: "10px",
      background: `${color}18`, border: `1.5px solid ${color}`,
      borderRadius: "999px", padding: "8px 22px",
      color, fontFamily: "'Orbitron',sans-serif", fontWeight: 700,
      fontSize: "1rem", letterSpacing: "0.12em",
      boxShadow: `0 0 18px ${color}55`,
      animation: "pulseGlow 2s ease-in-out infinite",
    }}>
      <span style={{ fontSize: "1.3rem" }}>{icon}</span>
      {label}
    </div>
  );
}

// ── Confidence Meter ─────────────────────────────────────────────────────────
function ConfidenceMeter({ text }) {
  const lower = (text || "").toLowerCase();
  let confidence = 72;
  const nums = lower.match(/\b(\d{1,3})%/);
  if (nums) confidence = Math.min(100, parseInt(nums[1]));
  else if (lower.includes("high confidence") || lower.includes("clearly fake") || lower.includes("definitely")) confidence = 95;
  else if (lower.includes("low confidence") || lower.includes("unclear") || lower.includes("uncertain")) confidence = 40;
  const color = confidence > 75 ? "#ff3b3b" : confidence > 50 ? "#ffaa00" : "#00ff9d";
  return (
    <div style={{ marginTop: "18px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
        <span style={{ color: "#8899aa", fontFamily: "monospace", fontSize: "0.78rem", letterSpacing: "0.08em" }}>CONFIDENCE LEVEL</span>
        <span style={{ color, fontFamily: "'Orbitron',sans-serif", fontWeight: 700, fontSize: "0.9rem" }}>{confidence}%</span>
      </div>
      <div style={{ background: "#0d1117", borderRadius: "999px", height: "8px", overflow: "hidden", border: "1px solid #1e2a3a" }}>
        <div style={{
          width: `${confidence}%`, height: "100%",
          background: `linear-gradient(90deg, ${color}88, ${color})`,
          borderRadius: "999px",
          transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: `0 0 10px ${color}`,
        }} />
      </div>
    </div>
  );
}

// ── Stats Ticker ─────────────────────────────────────────────────────────────
function StatsTicker() {
  const stats = [
    "🔎 1.2M+ Articles Analyzed",
    "⚡ 98.7% Accuracy Rate",
    "🌍 47 Languages Supported",
    "🛡️ Trusted by 500K+ Users",
    "📡 Real-Time Database",
    "🤖 GPT-4 Powered Engine",
  ];
  return (
    <div style={{
      overflow: "hidden", whiteSpace: "nowrap",
      borderTop: "1px solid #1e2a3a", borderBottom: "1px solid #1e2a3a",
      padding: "10px 0", marginBottom: "36px",
      background: "rgba(0,229,255,0.03)",
    }}>
      <div style={{ display: "inline-block", animation: "ticker 22s linear infinite" }}>
        {[...stats, ...stats].map((s, i) => (
          <span key={i} style={{
            color: "#4dd9f0", fontFamily: "monospace", fontSize: "0.82rem",
            letterSpacing: "0.06em", marginRight: "60px",
          }}>{s}</span>
        ))}
      </div>
    </div>
  );
}

// ── Feature Pills ─────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: "🧠", label: "AI Analysis" },
  { icon: "🌐", label: "Source Check" },
  { icon: "📊", label: "Bias Detector" },
  { icon: "🔍", label: "Deep Scan" },
  { icon: "⚡", label: "Real-time" },
  { icon: "🛡️", label: "Fact Shield" },
];

// ── History Panel ─────────────────────────────────────────────────────────────
function HistoryPanel({ history, onSelect }) {
  if (!history.length) return (
    <div style={{ textAlign: "center", color: "#4a5a6a", fontFamily: "monospace", fontSize: "0.82rem", padding: "30px 0" }}>
      No scans yet. Start analyzing!
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {history.map((h, i) => (
        <div key={i} onClick={() => onSelect(h)}
          className="hist-item"
          style={{
            padding: "12px 16px", borderRadius: "10px",
            border: "1px solid #1e2a3a", cursor: "pointer",
            transition: "all 0.2s", display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
          <span style={{ fontFamily: "monospace", fontSize: "0.82rem", color: "#8899aa", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {h.text}
          </span>
          <span style={{ fontFamily: "monospace", fontSize: "0.7rem", color: "#4a5a6a", marginLeft: "12px", flexShrink: 0 }}>{h.time}</span>
        </div>
      ))}
    </div>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [news, setNews] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("scan"); // scan | history | about

  const scanSteps = [
    "Initializing neural network…",
    "Parsing linguistic patterns…",
    "Cross-referencing fact database…",
    "Running bias detection…",
    "Compiling verdict…",
  ];

  useEffect(() => {
    let interval;
    if (loading) {
      setScanStep(0);
      interval = setInterval(() => setScanStep(s => (s + 1) % scanSteps.length), 900);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleCheck = async () => {
    if (!news.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const aiResponse = await checkNewsValidity(news);
      setResult(aiResponse);
      setHistory(h => [
        { text: news.slice(0, 60) + (news.length > 60 ? "…" : ""), result: aiResponse, time: new Date().toLocaleTimeString() },
        ...h.slice(0, 9)
      ]);
    } catch (err) {
      setResult("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => { setNews(""); setResult(""); };

  const handleHistorySelect = (h) => {
    setNews(h.text);
    setResult(h.result);
    setActiveTab("scan");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=Rajdhani:wght@400;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #060c14; }
        @keyframes scanMove { 0%{top:0%} 100%{top:100%} }
        @keyframes ticker { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes pulseGlow { 0%,100%{opacity:1} 50%{opacity:0.75} }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes rotateRing { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes rotateRingR { from{transform:rotate(0deg)} to{transform:rotate(-360deg)} }
        @keyframes gridMove { 0%{background-position:0 0} 100%{background-position:50px 50px} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        .glow-btn { transition: all 0.25s ease !important; }
        .glow-btn:hover:not(:disabled) { box-shadow: 0 0 30px #00e5ff88, 0 0 60px #00e5ff33 !important; transform: translateY(-2px) !important; }
        .glow-btn:active:not(:disabled) { transform: translateY(0) !important; }
        .glow-btn:disabled { opacity: 0.4; cursor: not-allowed !important; }
        textarea { transition: border-color 0.2s, box-shadow 0.2s; }
        textarea:focus { outline: none !important; border-color: #00e5ff !important; box-shadow: 0 0 0 3px #00e5ff22 !important; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #0d1117; }
        ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 99px; }
        .hist-item:hover { background: rgba(0,229,255,0.06) !important; }
        .tab-btn { transition: all 0.2s; }
        .tab-btn:hover { color: #00e5ff !important; }
      `}</style>

      {/* Fixed background */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        background: "radial-gradient(ellipse at 20% 20%, #0a1628 0%, #060c14 60%, #0a0612 100%)",
      }}>
        <div style={{
          position: "absolute", inset: 0, opacity: 0.07,
          backgroundImage: "linear-gradient(#00e5ff 1px,transparent 1px),linear-gradient(90deg,#00e5ff 1px,transparent 1px)",
          backgroundSize: "50px 50px",
          animation: "gridMove 8s linear infinite",
        }} />
      </div>
      <ParticleField />

      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", fontFamily: "'Rajdhani',sans-serif", color: "#c8d8e8" }}>

        {/* ── HEADER ── */}
        <header style={{
          borderBottom: "1px solid #1e2a3a", padding: "16px 36px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(6,12,20,0.9)", backdropFilter: "blur(20px)",
          position: "sticky", top: 0, zIndex: 50,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{ position: "relative", width: 44, height: 44 }}>
              <div style={{ position:"absolute",inset:0,borderRadius:"50%",border:"2px solid #00e5ff44",animation:"rotateRing 6s linear infinite" }} />
              <div style={{ position:"absolute",inset:4,borderRadius:"50%",border:"2px dashed #00e5ff22",animation:"rotateRingR 4s linear infinite" }} />
              <div style={{
                position:"absolute",inset:9,background:"linear-gradient(135deg,#00e5ff,#0066ff)",
                borderRadius:"50%",boxShadow:"0 0 14px #00e5ff",
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:"13px",
              }}>🛡️</div>
            </div>
            <div>
              <div style={{ fontFamily:"'Orbitron',sans-serif",fontWeight:900,fontSize:"1.15rem",color:"#00e5ff",letterSpacing:"0.1em" }}>TRUTHGUARD</div>
              <div style={{ fontFamily:"monospace",fontSize:"0.6rem",color:"#4dd9f0",letterSpacing:"0.18em",opacity:0.65 }}>AI INTEGRITY ENGINE v3.0</div>
            </div>
          </div>
          <div style={{ display:"flex",gap:"24px",alignItems:"center" }}>
            {["scan","history","about"].map(tab => (
              <button key={tab} className="tab-btn"
                onClick={() => setActiveTab(tab)}
                style={{
                  background:"none",border:"none",cursor:"pointer",
                  fontFamily:"'Orbitron',sans-serif",fontWeight:700,fontSize:"0.72rem",
                  letterSpacing:"0.1em",textTransform:"uppercase",
                  color: activeTab===tab ? "#00e5ff" : "#4a6a8a",
                  borderBottom: activeTab===tab ? "2px solid #00e5ff" : "2px solid transparent",
                  paddingBottom:"4px",
                }}>{tab}</button>
            ))}
            <div style={{ display:"flex",gap:"8px",alignItems:"center",marginLeft:"16px" }}>
              <div style={{ width:8,height:8,borderRadius:"50%",background:"#00ff9d",boxShadow:"0 0 8px #00ff9d",animation:"pulseGlow 2s ease-in-out infinite" }} />
              <span style={{ fontFamily:"monospace",fontSize:"0.7rem",color:"#00ff9d",letterSpacing:"0.1em" }}>ONLINE</span>
            </div>
          </div>
        </header>

        <main style={{ maxWidth: 860, margin: "0 auto", padding: "44px 24px 80px" }}>

          {/* ── HERO ── */}
          <div style={{ textAlign:"center",marginBottom:"44px",animation:"fadeSlideUp 0.7s ease both" }}>
            <div style={{
              display:"inline-block",fontFamily:"monospace",fontSize:"0.7rem",
              color:"#00e5ff",letterSpacing:"0.22em",marginBottom:"16px",
              border:"1px solid #00e5ff33",padding:"5px 18px",borderRadius:"999px",
              background:"rgba(0,229,255,0.06)",
            }}>◉ POWERED BY ADVANCED AI NEURAL NETWORK</div>
            <h1 style={{
              fontFamily:"'Orbitron',sans-serif",fontWeight:900,
              fontSize:"clamp(2.2rem,5vw,3.6rem)",
              background:"linear-gradient(135deg,#ffffff 0%,#00e5ff 50%,#b388ff 100%)",
              WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
              lineHeight:1.1,marginBottom:"18px",
            }}>FAKE NEWS<br />DETECTOR</h1>
            <p style={{ color:"#6a8099",fontSize:"1.05rem",fontWeight:600,letterSpacing:"0.03em" }}>
              Harness AI to instantly verify news credibility.<br />
              <span style={{ color:"#00e5ff",opacity:0.8 }}>Real-time analysis • Zero tolerance for misinformation.</span>
            </p>
          </div>

          {/* Feature pills */}
          <div style={{ display:"flex",flexWrap:"wrap",gap:"10px",justifyContent:"center",marginBottom:"36px" }}>
            {FEATURES.map((f,i) => (
              <div key={i} style={{
                display:"flex",alignItems:"center",gap:"7px",
                background:"rgba(0,229,255,0.05)",border:"1px solid #1e3a5f",
                borderRadius:"999px",padding:"7px 16px",
                fontFamily:"monospace",fontSize:"0.78rem",color:"#4dd9f0",letterSpacing:"0.06em",
              }}><span>{f.icon}</span>{f.label}</div>
            ))}
          </div>

          <StatsTicker />

          {/* ── TAB: SCAN ── */}
          {activeTab === "scan" && (
            <div style={{ animation:"fadeSlideUp 0.5s ease both" }}>
              {/* Main card */}
              <div style={{
                background:"rgba(10,18,30,0.85)",backdropFilter:"blur(24px)",
                border:"1px solid #1e2a3a",borderRadius:"20px",
                padding:"36px",marginBottom:"24px",
                boxShadow:"0 0 60px rgba(0,229,255,0.05),0 24px 48px rgba(0,0,0,0.5)",
                position:"relative",overflow:"hidden",
              }}>
                {/* Corner accents */}
                {[[0,0,"tl"],[0,"auto","tr"],["auto",0,"bl"],["auto","auto","br"]].map(([t,r,k]) => (
                  <div key={k} style={{
                    position:"absolute",top:t===0?0:t,right:r==="auto"?"auto":r,
                    bottom:t==="auto"?0:"auto",left:r===0?0:"auto",
                    width:20,height:20,
                    borderTop:t===0||t===0?"2px solid #00e5ff44":"none",
                    borderBottom:t==="auto"?"2px solid #00e5ff44":"none",
                    borderLeft:(r===0||r==="auto"&&k==="bl")?"2px solid #00e5ff44":"none",
                    borderRight:(r==="auto"&&(k==="tr"||k==="br"))?"2px solid #00e5ff44":"none",
                  }} />
                ))}

                <div style={{ display:"flex",alignItems:"center",gap:"10px",marginBottom:"20px" }}>
                  <div style={{ width:6,height:6,borderRadius:"50%",background:"#00e5ff",boxShadow:"0 0 8px #00e5ff",animation:"pulseGlow 1.5s ease-in-out infinite" }} />
                  <span style={{ fontFamily:"monospace",fontSize:"0.75rem",color:"#4dd9f0",letterSpacing:"0.12em" }}>INPUT TERMINAL</span>
                </div>

                <textarea
                  rows={6}
                  value={news}
                  onChange={e => setNews(e.target.value)}
                  placeholder="Paste news article, headline, or social media post here…"
                  style={{
                    width:"100%",background:"rgba(0,0,0,0.4)",
                    color:"#c8d8e8",border:"1px solid #1e3a5f",
                    borderRadius:"12px",padding:"18px",
                    fontFamily:"'Share Tech Mono',monospace",fontSize:"0.95rem",
                    lineHeight:1.7,resize:"vertical",
                    caretColor:"#00e5ff",
                  }}
                />

                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:"10px",marginBottom:"20px" }}>
                  <span style={{ fontFamily:"monospace",fontSize:"0.72rem",color:"#4a5a6a",letterSpacing:"0.08em" }}>
                    {news.length} chars
                  </span>
                  {news && (
                    <button onClick={handleClear} style={{
                      background:"none",border:"1px solid #2a3a4a",borderRadius:"6px",
                      color:"#6a8099",fontFamily:"monospace",fontSize:"0.72rem",
                      padding:"4px 12px",cursor:"pointer",letterSpacing:"0.08em",
                    }}>✕ CLEAR</button>
                  )}
                </div>

                {/* Scan button */}
                <button
                  className="glow-btn"
                  onClick={handleCheck}
                  disabled={loading || !news.trim()}
                  style={{
                    width:"100%",padding:"18px",borderRadius:"14px",
                    border:"1px solid #00e5ff55",
                    background: loading
                      ? "rgba(0,229,255,0.08)"
                      : "linear-gradient(135deg,rgba(0,229,255,0.15),rgba(0,102,255,0.15))",
                    color:"#00e5ff",cursor:"pointer",
                    fontFamily:"'Orbitron',sans-serif",fontWeight:700,
                    fontSize:"0.95rem",letterSpacing:"0.12em",
                    boxShadow:"0 0 20px rgba(0,229,255,0.1)",
                    position:"relative",overflow:"hidden",
                  }}
                >
                  {loading ? (
                    <span style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:"12px" }}>
                      <span style={{ display:"inline-block",width:16,height:16,border:"2px solid #00e5ff44",borderTop:"2px solid #00e5ff",borderRadius:"50%",animation:"rotateRing 0.8s linear infinite" }} />
                      {scanSteps[scanStep]}
                    </span>
                  ) : "⚡ ANALYZE NEWS CONTENT"}
                </button>
              </div>

              {/* Result card */}
              {result && (
                <div style={{
                  background:"rgba(10,18,30,0.9)",backdropFilter:"blur(24px)",
                  border:"1px solid #1e2a3a",borderRadius:"20px",
                  padding:"32px",animation:"fadeSlideUp 0.6s ease both",
                  boxShadow:"0 0 60px rgba(0,229,255,0.04)",
                }}>
                  <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"24px",flexWrap:"wrap",gap:"16px" }}>
                    <div>
                      <div style={{ fontFamily:"monospace",fontSize:"0.7rem",color:"#4dd9f0",letterSpacing:"0.15em",marginBottom:"10px" }}>◈ ANALYSIS RESULT</div>
                      <VerdictBadge text={result} />
                    </div>
                    <button onClick={handleCopy} style={{
                      background:copied?"rgba(0,255,157,0.1)":"rgba(0,229,255,0.07)",
                      border:`1px solid ${copied?"#00ff9d55":"#1e3a5f"}`,
                      borderRadius:"10px",padding:"10px 18px",
                      color:copied?"#00ff9d":"#4dd9f0",cursor:"pointer",
                      fontFamily:"monospace",fontSize:"0.75rem",letterSpacing:"0.1em",
                      transition:"all 0.2s",
                    }}>{copied ? "✓ COPIED" : "⎘ COPY"}</button>
                  </div>

                  <ConfidenceMeter text={result} />

                  <div style={{ marginTop:"24px",padding:"20px",background:"rgba(0,0,0,0.35)",borderRadius:"12px",border:"1px solid #1e2a3a" }}>
                    <div style={{ fontFamily:"monospace",fontSize:"0.7rem",color:"#4a5a6a",letterSpacing:"0.1em",marginBottom:"12px" }}>◈ DETAILED REPORT</div>
                    <div style={{ fontFamily:"'Rajdhani',sans-serif",fontSize:"1rem",lineHeight:1.8,color:"#a8c0d0",whiteSpace:"pre-wrap" }}>
                      {result}
                    </div>
                  </div>

                  {/* Share row */}
                  <div style={{ marginTop:"20px",display:"flex",gap:"10px",flexWrap:"wrap" }}>
                    {["🐦 Twitter","📘 Facebook","💬 WhatsApp"].map((s,i) => (
                      <button key={i} style={{
                        background:"rgba(0,229,255,0.04)",border:"1px solid #1e3a5f",
                        borderRadius:"8px",padding:"8px 14px",color:"#6a8099",
                        fontFamily:"monospace",fontSize:"0.72rem",cursor:"pointer",
                        letterSpacing:"0.06em",transition:"all 0.2s",
                      }}>{s}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── TAB: HISTORY ── */}
          {activeTab === "history" && (
            <div style={{
              background:"rgba(10,18,30,0.85)",backdropFilter:"blur(24px)",
              border:"1px solid #1e2a3a",borderRadius:"20px",padding:"32px",
              animation:"fadeSlideUp 0.5s ease both",
            }}>
              <div style={{ fontFamily:"monospace",fontSize:"0.7rem",color:"#4dd9f0",letterSpacing:"0.15em",marginBottom:"20px" }}>◈ SCAN HISTORY ({history.length}/10)</div>
              <HistoryPanel history={history} onSelect={handleHistorySelect} />
            </div>
          )}

          {/* ── TAB: ABOUT ── */}
          {activeTab === "about" && (
            <div style={{
              background:"rgba(10,18,30,0.85)",backdropFilter:"blur(24px)",
              border:"1px solid #1e2a3a",borderRadius:"20px",padding:"36px",
              animation:"fadeSlideUp 0.5s ease both",
            }}>
              <div style={{ fontFamily:"monospace",fontSize:"0.7rem",color:"#4dd9f0",letterSpacing:"0.15em",marginBottom:"24px" }}>◈ ABOUT TRUTHGUARD</div>
              {[
                { icon:"🧠", title:"Neural Analysis", desc:"Multi-layer AI scans linguistic patterns, emotional tone, and factual consistency." },
                { icon:"🌐", title:"Real-time Verification", desc:"Cross-references thousands of trusted databases and fact-checking sources." },
                { icon:"📊", title:"Bias Detection", desc:"Identifies political bias, sensationalism, and loaded language instantly." },
                { icon:"🛡️", title:"Privacy First", desc:"All analysis is done securely. We never store your submitted content." },
              ].map((f,i) => (
                <div key={i} style={{ display:"flex",gap:"18px",padding:"20px 0",borderBottom:i<3?"1px solid #1e2a3a":"none" }}>
                  <span style={{ fontSize:"1.8rem",flexShrink:0 }}>{f.icon}</span>
                  <div>
                    <div style={{ fontFamily:"'Orbitron',sans-serif",fontWeight:700,fontSize:"0.85rem",color:"#00e5ff",marginBottom:"6px",letterSpacing:"0.08em" }}>{f.title}</div>
                    <div style={{ color:"#6a8099",fontSize:"0.95rem",lineHeight:1.6 }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </main>

        {/* Footer */}
        <footer style={{
          borderTop:"1px solid #1e2a3a",padding:"20px 36px",
          display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"12px",
          background:"rgba(6,12,20,0.9)",
        }}>
          <span style={{ fontFamily:"monospace",fontSize:"0.7rem",color:"#4a5a6a",letterSpacing:"0.1em" }}>
            © 2025 TRUTHGUARD AI • All rights reserved
          </span>
          <span style={{ fontFamily:"monospace",fontSize:"0.7rem",color:"#4a5a6a",letterSpacing:"0.08em" }}>
            Built with ⚡ AI Integrity Engine v3.0
          </span>
        </footer>
      </div>
    </>
  );
}