import React, { useRef, useState } from "react";
import ScoreRing from "./components/ScoreRing.jsx";
import Annotated from "./components/Annotated.jsx";
import { analyzeResume, verdict } from "./utils/analyzer.js";
import { extractText } from "./utils/parseFile.js";
import { aiReview } from "./utils/aiReview.js";

const SAMPLE = `Priya Nair
priya.nair@email.com | +91 98765 43210 | linkedin.com/in/priyanair | github.com/priyanair

SUMMARY
Final-year computer science student with experience building full-stack web apps.

EXPERIENCE
Software Engineering Intern, Acme Labs
- Built a React dashboard used by 1,200 customers, cutting report time by 40%
- Responsible for fixing bugs in the backend
- Automated deployments with GitHub Actions, saving 6 hours per week

PROJECTS
Credit Card Fraud Detection
- Developed an ensemble model that improved recall by 18% on imbalanced data
- Worked on a MERN interface for analysts

EDUCATION
B.E. Computer Science, 2026

SKILLS
JavaScript, React, Node.js, MongoDB, Python, Git`;

export default function App() {
  const [text, setText] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState(null);
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [ai, setAi] = useState({ loading: false, text: "", error: "" });
  const [tab, setTab] = useState("issues");
  const fileRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const t = await extractText(file);
      if (t.trim().length < 50) throw new Error("Could not read text from this file. If it is a scanned PDF, paste the text instead.");
      setText(t.trim());
      setFileName(file.name);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const analyze = () => {
    if (text.trim().length < 50) {
      setError("Add your resume text or upload a file first.");
      return;
    }
    setError("");
    setAi({ loading: false, text: "", error: "" });
    setResult(analyzeResume(text, jd));
    setTab("issues");
  };

  const runAi = async () => {
    setAi({ loading: true, text: "", error: "" });
    try {
      const out = await aiReview({ apiKey: apiKey.trim(), resume: text, jobDescription: jd });
      setAi({ loading: false, text: out, error: "" });
    } catch (e) {
      setAi({ loading: false, text: "", error: e.message });
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="app">
      <header className="top">
        <h1>Resume Checker</h1>
        <p>Upload a resume, get a score, and see exactly which lines to fix.</p>
      </header>

      <main className="grid">
        <section className="panel input">
          <div
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
            <strong>{busy ? "Reading file…" : fileName || "Drop a PDF, DOCX or TXT here"}</strong>
            <span>{fileName ? "Click to replace" : "or click to browse"}</span>
          </div>

          <label className="field">
            <span>Resume text</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder="Paste your resume here" />
          </label>

          <label className="field">
            <span>Job description <em>(optional, enables job match)</em></span>
            <textarea value={jd} onChange={(e) => setJd(e.target.value)} rows={6} placeholder="Paste the job posting to check keyword match" />
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <div className="actions">
            <button className="primary" onClick={analyze}>Check resume</button>
            <button className="ghost" onClick={() => { setText(SAMPLE); setFileName(""); }}>Load sample</button>
            <button className="ghost" onClick={() => { setText(""); setJd(""); setResult(null); setFileName(""); setError(""); }}>Clear</button>
          </div>
        </section>

        <section className="panel output" aria-live="polite">
          {!result ? (
            <div className="empty">
              <h2>No report yet</h2>
              <p>Add your resume on the left and select Check resume. Your text never leaves your browser unless you request the AI review.</p>
            </div>
          ) : (
            <>
              <div className="summary">
                <ScoreRing score={result.overall} label={verdict(result.overall)} />
                <ul className="bars">
                  {result.parts.map((p) => (
                    <li key={p.key}>
                      <div className="bar-head"><span>{p.label}</span><b>{p.score}</b></div>
                      <div className="bar"><i style={{ width: `${p.score}%` }} className={p.score >= 75 ? "g" : p.score >= 50 ? "w" : "b"} /></div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="tabs" role="tablist">
                {[["issues", "Fixes"], ["marked", "Marked-up resume"], ["keywords", "Keywords"], ["ai", "AI review"]].map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
                ))}
              </div>

              {tab === "issues" && (
                <ul className="issues">
                  {result.issues.map((it, i) => (
                    <li key={i} className={it.type}>
                      <b>{it.title}</b>
                      <span>{it.detail}</span>
                    </li>
                  ))}
                </ul>
              )}

              {tab === "marked" && <Annotated text={text} />}

              {tab === "keywords" && (
                result.matched.length + result.missing.length === 0 ? (
                  <p className="muted">Paste a job description and check again to see keyword matches.</p>
                ) : (
                  <div className="kw">
                    <h3>Found in your resume</h3>
                    <div className="chips">{result.matched.map((k) => <span key={k} className="chip ok">{k}</span>)}</div>
                    <h3>Missing</h3>
                    <div className="chips">{result.missing.map((k) => <span key={k} className="chip no">{k}</span>)}</div>
                  </div>
                )
              )}

              {tab === "ai" && (
                <div className="ai">
                  <p className="muted">Sends your resume to Anthropic’s API for a written review with rewritten bullets. Paste an API key; it stays in this tab and is never saved.</p>
                  <div className="row">
                    <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-ant-…" aria-label="Anthropic API key" />
                    <button className="primary" disabled={!apiKey.trim() || ai.loading} onClick={runAi}>
                      {ai.loading ? "Reviewing…" : "Run AI review"}
                    </button>
                  </div>
                  {ai.error && <p className="error">{ai.error}</p>}
                  {ai.text && <pre className="ai-out">{ai.text}</pre>}
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
