import { useState } from "react";
import { api } from "../api";

export default function Workspace({ doc }) {
  const [text, setText] = useState(doc?.text || "");
  const [rawInput, setRawInput] = useState("");
  const [ocrResult, setOcrResult] = useState(null);
  const [spellResult, setSpellResult] = useState(null);
  const [tab, setTab] = useState("fix");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const runFixOcr = async () => {
    if (!rawInput.trim()) return;
    setLoading(true);
    setOcrResult(null);
    try {
      const res = await api.fixOcr(rawInput);
      setOcrResult(res);
      setText(res.cleaned_text || "");
    } catch (err) {
      showToast("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const runSpellCheck = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setSpellResult(null);
    try {
      const res = await api.spellCheck(text);
      setSpellResult(res);
    } catch (err) {
      showToast("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyFix = (wrong, correct) => {
    setText((t) => t.replace(wrong, correct));
    setSpellResult((prev) => ({
      ...prev,
      errors: prev.errors.filter((e) => e.wrong !== wrong),
      error_count: (prev.error_count || 1) - 1,
    }));
  };

  const saveDoc = async () => {
    if (!text.trim() || !doc) { showToast("ไม่มีข้อความให้บันทึก"); return; }
    try {
      await api.saveDocument(doc.id, text);
      showToast("💾 บันทึกสำเร็จแล้วครับ!");
    } catch (err) {
      showToast("❌ " + err.message);
    }
  };

  const downloadTxt = () => {
    if (!text.trim()) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${doc?.name?.replace(/\.[^.]+$/, "") || "ocr_result"}_ocr.txt`;
    a.click();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>✏️ Workspace</h2>
        <p className="page-sub">{doc ? `กำลังแก้ไข: ${doc.name}` : "ยังไม่ได้เลือกเอกสาร"}</p>
      </div>

      <div className="ws-cols">
        <div className="panel">
          <h3 className="panel-title">🖼 รูปภาพต้นฉบับ</h3>
          <div className="img-preview">
            {doc?._imgUrl
              ? <img src={doc._imgUrl} alt="uploaded" />
              : <><p className="preview-icon">🖼</p><p className="muted">{doc?.name || "ยังไม่มีรูปภาพ"}</p></>
            }
          </div>
        </div>

        <div className="panel">
          <h3 className="panel-title">📝 ผลลัพธ์ OCR (แก้ไขได้)</h3>
          <textarea
            className="ocr-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ข้อความจาก OCR จะปรากฏที่นี่..."
          />
          <div className="action-row">
            <button className="btn-primary" onClick={saveDoc}>💾 บันทึกลง Database</button>
            <button className="btn-secondary" onClick={downloadTxt} disabled={!text.trim()}>⬇️ ดาวน์โหลด .txt</button>
          </div>
        </div>
      </div>

      <div className="ai-section">
        <h3 className="panel-title">🤖 AI Engine</h3>
        <div className="tabs">
          <button className={`tab-btn ${tab === "fix" ? "active" : ""}`} onClick={() => setTab("fix")}>
            🔧 แก้ไขข้อความ OCR
          </button>
          <button className={`tab-btn ${tab === "spell" ? "active" : ""}`} onClick={() => setTab("spell")}>
            📋 ตรวจสอบคำผิด
          </button>
        </div>

        {tab === "fix" && (
          <div className="tab-content">
            <textarea
              className="raw-textarea"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="พิมพ์ข้อความ OCR ดิบ เช่น: สวัวดีครับ วันนี้พมมานำเสนอ..."
              rows={3}
            />
            <button className="btn-primary" onClick={runFixOcr} disabled={loading || !rawInput.trim()}>
              {loading ? "⏳ กำลังประมวลผล..." : "▶ ประมวลผล AI"}
            </button>
            {ocrResult && (
              <div className="result-box">
                <div className="result-meta">
                  <span className="chip chip-success">ความมั่นใจ {Math.round((ocrResult.confidence_score || 0.8) * 100)}%</span>
                  <span className="chip">ภาษาไทย</span>
                </div>
                <p className="result-label">ข้อความที่แก้ไขแล้ว:</p>
                <p className="result-text">{ocrResult.cleaned_text}</p>
                {ocrResult.modern_translation && (
                  <>
                    <p className="result-label">คำแปลภาษาปัจจุบัน:</p>
                    <p className="result-text muted">{ocrResult.modern_translation}</p>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "spell" && (
          <div className="tab-content">
            <p className="hint-text">ตรวจสอบคำผิดในกล่องข้อความด้านบน</p>
            <button className="btn-primary" onClick={runSpellCheck} disabled={loading || !text.trim()}>
              {loading ? "⏳ กำลังตรวจสอบ..." : "🔍 ตรวจสอบคำผิด"}
            </button>

            {spellResult && (
              <div className="result-box">
                {spellResult.error_count === 0 ? (
                  <p className="success-msg">✅ ไม่พบคำผิด! ข้อความถูกต้องทั้งหมด</p>
                ) : (
                  <>
                    <p className="warn-msg">⚠️ พบคำผิด {spellResult.error_count} คำ</p>
                    <div className="error-list">
                      {spellResult.errors.map((err, i) => (
                        <div className="error-item" key={i}>
                          <div className="error-words">
                            <span className="wrong-word">❌ {err.wrong}</span>
                            <span className="arrow">→</span>
                            <span className="correct-word">✅ {err.correct}</span>
                          </div>
                          <p className="error-hint">{err.suggestion}</p>
                          <button className="btn-fix" onClick={() => applyFix(err.wrong, err.correct)}>
                            แก้ไขคำนี้
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      className="btn-primary"
                      style={{ marginTop: "12px" }}
                      onClick={() => { setText(spellResult.corrected_text); setSpellResult(null); }}
                    >
                      ✅ ใช้ข้อความที่แก้ไขครบแล้ว
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
