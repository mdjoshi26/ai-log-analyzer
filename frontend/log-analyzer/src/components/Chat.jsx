import React, { useState } from "react";
import { queryLogs, getResult } from "../api/api";

export default function Chat() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const pollResult = async (taskId) => {
    let done = false;

    while (!done) {
      const res = await getResult(taskId);

      if (res.status === "SUCCESS") {
        setResult(res.result);
        setLoading(false);
        done = true;
      } else if (res.status === "FAILURE") {
        setError(typeof res.result === "string" ? res.result : "Task failed");
        setLoading(false);
        done = true;
      } else {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  };

  const handleQuery = async () => {
    const q = query.trim();
    if (!q) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await queryLogs(q);
      if (!res.task_id) {
        throw new Error("No task_id from server");
      }
      await pollResult(res.task_id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setLoading(false);
    }
  };

  return (
    <div>
      <h3>Ask Questions</h3>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Why did the system fail?"
      />

      <button onClick={handleQuery}>Analyze</button>

      {loading && <p>Analyzing logs...</p>}

      {error && (
        <p style={{ color: "crimson", marginTop: 12 }} role="alert">
          {error}
        </p>
      )}

      {result && (
        <div style={{ marginTop: 20 }}>
          <h3>Analysis</h3>

          <pre>{result.analysis}</pre>

          <h4>Sources</h4>
          {result.sources.map((s, i) => (
            <div key={i}>
              <p><b>Score:</b> {s.score}</p>
              <p>{s.text}</p>
              <hr />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}