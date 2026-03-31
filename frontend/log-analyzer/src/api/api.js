const BASE_URL = "http://localhost:8000";

export const uploadLogs = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  return res.json();
};

export const queryLogs = async (query) => {
  const res = await fetch(`${BASE_URL}/query?q=${query}`, {
    method: "POST",
  });

  return res.json();
};

export const getResult = async (taskId) => {
  const res = await fetch(`${BASE_URL}/result/${taskId}`);
  return res.json();
};