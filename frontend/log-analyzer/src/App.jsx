import React, { useState } from "react";
import Upload from "./components/Upload";
import Chat from "./components/Chat";

function LogoMark() {
  return (
    <div className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M4.5 7.5h15M7 12h10M9.5 16.5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12 2.75a9.25 9.25 0 1 1 0 18.5 9.25 9.25 0 0 1 0-18.5Z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function App() {
  const [uploadSummary, setUploadSummary] = useState(null);

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="Trace AI home">
          <LogoMark />
          <span>Trace<span className="brand-accent">AI</span></span>
        </a>
        <div className="system-pill"><span className="status-dot" />System operational</div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="eyebrow"><span>✦</span> AI-powered observability</div>
          <h1>Turn noisy logs into<br /><span>clear answers.</span></h1>
          <p>Upload your application logs and ask questions in plain English. TraceAI surfaces the signals that matter and suggests what to do next.</p>
        </section>

        <section className="workspace" aria-label="Log analysis workspace">
          <Upload onUploadComplete={setUploadSummary} />
          <Chat uploadSummary={uploadSummary} />
        </section>

        <section className="feature-strip" aria-label="Platform features">
          <div className="feature-item"><span className="feature-icon">⌁</span><div><strong>Semantic search</strong><span>Find related events, not just keywords</span></div></div>
          <div className="feature-item"><span className="feature-icon">◇</span><div><strong>Root-cause analysis</strong><span>Understand why incidents happened</span></div></div>
          <div className="feature-item"><span className="feature-icon">↗</span><div><strong>Actionable fixes</strong><span>Get practical next steps in seconds</span></div></div>
        </section>
      </main>

      <footer><span>TraceAI</span><span className="footer-separator">·</span><span>Built for faster incident response</span></footer>
    </div>
  );
}

export default App;
