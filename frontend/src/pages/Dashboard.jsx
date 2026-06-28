import { useState, useEffect } from "react";
import { api } from "../api";

export default function Dashboard({ onOpenWorkspace }) {
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    api.getDocuments().then(setDocs).catch(console.error);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.upload(file);
      if (res.success) {
        setDocs((prev) => [res.doc, ...prev]);
        showToast(`✅ อัปโหลด "${file.name}" สำเร็จ!`);
      }
    } catch (err) {
      showToast("❌ เกิดข้อผิดพลาด: " + err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>📁 คลังเอกสาร</h2>
        <p className="page-sub">อัปโหลดและจัดการไฟล์ลายมือของคุณ</p>
      </div>

      <div className="upload-zone" onClick={() => document.getElementById("fileInput").click()}>
        <p className="upload-icon">☁️</p>
        <p>ลากไฟล์มาวางที่นี่ หรือ <span className="upload-link">คลิกเพื่อเลือกไฟล์</span></p>
        <p className="upload-hint">รองรับ .png, .jpg, .jpeg</p>
        {uploading && <p className="uploading-text">⏳ กำลังประมวลผล OCR...</p>}
      </div>
      <input
        id="fileInput"
        type="file"
        accept=".png,.jpg,.jpeg"
        style={{ display: "none" }}
        onChange={handleUpload}
      />

      <div className="section-title">ประวัติเอกสาร</div>
      <table className="doc-table">
        <thead>
          <tr>
            <th>ชื่อไฟล์</th>
            <th>วันที่</th>
            <th>สถานะ</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {docs.map((doc) => (
            <tr key={doc.id}>
              <td>📄 {doc.name}</td>
              <td className="muted">{doc.date}</td>
              <td>
                <span className={`badge ${doc.status === "เสร็จแล้ว" ? "badge-done" : "badge-proc"}`}>
                  {doc.status}
                </span>
              </td>
              <td>
                <button className="btn-open" onClick={() => onOpenWorkspace(doc)}>
                  เปิด Workspace
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
