const BASE_URL = "http://localhost:8000";

export const uploadLogs = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Upload failed (HTTP ${res.status})`);
  }
  return res.json();
};

export const queryLogs = async (query) => {
  const q = encodeURIComponent(query);
  const res = await fetch(`${BASE_URL}/query?q=${q}`, {
    method: "POST",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
};

export const getResult = async (taskId) => {
  const res = await fetch(`${BASE_URL}/result/${taskId}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
};
