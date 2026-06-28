const BASE = "http://localhost:8000/api";

async function req(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "เกิดข้อผิดพลาด");
  }
  return res.json();
}

export const api = {
  login: (username, password) =>
    req("/login", { method: "POST", body: JSON.stringify({ username, password }) }),

  getDocuments: () => req("/documents"),

  saveDocument: (doc_id, text) =>
    req("/documents/save", { method: "POST", body: JSON.stringify({ doc_id, text }) }),

  upload: (file) => {
    const fd = new FormData();  
    fd.append("file", file);
    return fetch(BASE + "/upload", { method: "POST", body: fd }).then((r) => r.json());
  },

  fixOcr: (raw_text) =>
    req("/fix-ocr", { method: "POST", body: JSON.stringify({ raw_text }) }),

  spellCheck: (text) =>
    req("/spell-check", { method: "POST", body: JSON.stringify({ text }) }),
};
