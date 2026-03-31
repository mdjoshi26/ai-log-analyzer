import React, { useState } from "react";
import { queryLogs, getResult } from "../api/api";

export default function Chat() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const pollResult = async (taskId) => {
    let done = false;

    while (!done) {
      const res = await getResult(taskId);

      if (res.status === "SUCCESS") {
        setResult(res.result);
        setLoading(false);
        done = true;
      } else {
        await new Promise((r) => setTimeout(r, 2000)); // wait 2 sec
      }
    }
  };

  const handleQuery = async () => {
    setLoading(true);
    setResult(null);

    const res = await queryLogs(query);
    pollResult(res.task_id);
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