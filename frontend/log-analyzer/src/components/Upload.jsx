import React, { useRef, useState } from "react";
import { uploadLogs } from "../api/api";

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v3A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Upload({ onUploadComplete }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [state, setState] = useState("idle");
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);

  const chooseFile = (selected) => {
    if (!selected) return;
    setFile(selected);
    setState("ready");
    setMessage("");
  };

  const handleUpload = async () => {
    if (!file || state === "uploading") return;
    setState("uploading");
    setMessage("Indexing your log file…");

    try {
      const result = await uploadLogs(file);
      setState("success");
      setMessage(`${result.chunks_stored} log chunks indexed and ready`);
      onUploadComplete?.({ fileName: file.name, chunks: result.chunks_stored });
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Upload failed. Please try again.");
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  };

  return (
    <article className="panel upload-panel">
      <div className="panel-heading">
        <span className="step-number">01</span>
        <div><h2>Add your logs</h2><p>Choose a text-based log file to analyze.</p></div>
      </div>

      <div
        className={`drop-zone ${dragging ? "is-dragging" : ""} ${file ? "has-file" : ""}`}
        onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex="0"
        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") inputRef.current?.click(); }}
      >
        <input ref={inputRef} className="file-input" type="file" accept=".log,.txt,.json,.csv,text/plain,application/json" onChange={(event) => chooseFile(event.target.files?.[0])} />
        <div className="upload-icon"><UploadIcon /></div>
        {file ? (
          <><strong className="file-name">{file.name}</strong><span className="file-meta">{(file.size / 1024).toFixed(1)} KB · Click to replace</span></>
        ) : (
          <><strong>Drop your file here</strong><span>or <u>browse from your computer</u></span><small>LOG, TXT, JSON or CSV</small></>
        )}
      </div>

      <button className="primary-button" onClick={handleUpload} disabled={!file || state === "uploading"}>
        {state === "uploading" ? <><span className="spinner" /> Processing logs</> : <>Upload &amp; index logs <span aria-hidden="true">→</span></>}
      </button>

      {message && <div className={`inline-status ${state}`} role="status"><span>{state === "success" ? "✓" : state === "error" ? "!" : "·"}</span>{message}</div>}
    </article>
  );
}
