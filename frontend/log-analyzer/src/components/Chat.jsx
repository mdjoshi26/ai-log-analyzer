import React, { useState } from "react";
import { queryLogs, getResult } from "../api/api";

const suggestions = [
  "What caused the latest error?",
  "Are there any unusual patterns?",
  "What should I fix first?",
];

function parseAnalysis(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    const cleaned = value.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function AnalysisResult({ result }) {
  const analysis = parseAnalysis(result.analysis);
  const severity = analysis?.severity?.toUpperCase();

  return (
    <div className="result-wrap" aria-live="polite">
      <div className="result-header">
        <div><span className="result-kicker">Analysis complete</span><h3>Incident summary</h3></div>
        {severity && <span className={`severity severity-${severity.toLowerCase()}`}>{severity}</span>}
      </div>

      {analysis ? (
        <div className="analysis-grid">
          <div className="analysis-card root-cause"><span className="analysis-label">Root cause</span><p>{analysis.root_cause || "No root cause returned."}</p></div>
          <div className="analysis-card fix-card"><span className="analysis-label">Recommended fix</span><p>{analysis.fix || "No recommendation returned."}</p></div>
          {analysis.explanation && <div className="analysis-card explanation-card"><span className="analysis-label">Why this happened</span><p>{analysis.explanation}</p></div>}
        </div>
      ) : (
        <pre className="raw-analysis">{String(result.analysis)}</pre>
      )}

      {result.sources?.length > 0 && (
        <details className="sources">
          <summary>View {result.sources.length} supporting log excerpts <span>⌄</span></summary>
          <div className="source-list">
            {result.sources.map((source, index) => (
              <div className="source-item" key={`${source.score}-${index}`}>
                <div className="source-meta"><span>Excerpt {index + 1}</span><span>{Math.round(source.score * 100)}% match</span></div>
                <code>{source.text}</code>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export default function Chat({ uploadSummary }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const pollResult = async (taskId) => {
    while (true) {
      const response = await getResult(taskId);
      if (response.status === "SUCCESS") return response.result;
      if (response.status === "FAILURE") throw new Error(typeof response.result === "string" ? response.result : "Analysis failed");
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  };

  const handleQuery = async (event) => {
    event?.preventDefault();
    const question = query.trim();
    if (!question || loading) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await queryLogs(question);
      if (!response.task_id) throw new Error("The server did not return a task ID.");
      setResult(await pollResult(response.task_id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="panel chat-panel">
      <div className="panel-heading">
        <span className="step-number">02</span>
        <div><h2>Ask about an incident</h2><p>{uploadSummary ? `${uploadSummary.fileName} is ready to explore.` : "Get precise answers from your indexed logs."}</p></div>
      </div>

      <form className="question-form" onSubmit={handleQuery}>
        <label htmlFor="log-question">What would you like to investigate?</label>
        <div className="textarea-wrap">
          <textarea
            id="log-question"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleQuery(event);
              }
            }}
            placeholder="e.g. Why did the checkout service fail around 3:00 PM?"
            rows="4"
          />
          <span className="keyboard-hint">↵ to analyze</span>
        </div>

        <div className="suggestions">
          {suggestions.map((suggestion) => <button type="button" className="suggestion-chip" key={suggestion} onClick={() => setQuery(suggestion)}>{suggestion}</button>)}
        </div>

        <button className="analyze-button" type="submit" disabled={!query.trim() || loading}>
          {loading ? <><span className="spinner" /> Analyzing signals…</> : <><span className="sparkle">✦</span> Analyze logs</>}
        </button>
      </form>

      {error && <div className="error-message" role="alert"><span>!</span><div><strong>We couldn’t complete the analysis</strong><p>{error}</p></div></div>}
      {result && <AnalysisResult result={result} />}
    </article>
  );
}
