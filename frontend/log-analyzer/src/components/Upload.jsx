import React, { useState } from "react";
import { uploadLogs } from "../api/api";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  const handleUpload = async () => {
    if (!file) return;

    setStatus("Uploading...");
    const res = await uploadLogs(file);

    setStatus(`Stored ${res.chunks_stored} chunks`);
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <h3>Upload Logs</h3>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={handleUpload}>Upload</button>
      <p>{status}</p>
    </div>
  );
}