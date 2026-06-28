from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import anthropic
import json
import random
from datetime import datetime
from typing import Optional

app = FastAPI(title="Smart Handwriting OCR API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic()

# ── In-memory store (แทน Database) ─────────────────────────────
fake_users = {"admin": "1234", "user": "pass"}

documents_db = [
    {"id": 1, "name": "handwrite_001.jpg", "date": "24 มิ.ย. 2568", "status": "เสร็จแล้ว",  "text": "สวัสดีครับ วันนี้ผมมานำเสนอโปรเจคจบครับ"},
    {"id": 2, "name": "letter_scan.png",   "date": "20 มิ.ย. 2568", "status": "กำลังประมวลผล", "text": ""},
    {"id": 3, "name": "note_page2.jpg",    "date": "15 มิ.ย. 2568", "status": "เสร็จแล้ว",  "text": "บันทึกการประชุมประจำเดือนมิถุนายน"},
]
next_id = 4

# ── Schemas ─────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    username: str
    password: str

class OCRRequest(BaseModel):
    raw_text: str

class SpellCheckRequest(BaseModel):
    text: str

class SaveDocRequest(BaseModel):
    doc_id: int
    text: str

# ── Auth ────────────────────────────────────────────────────────
@app.post("/api/login")
def login(body: LoginRequest):
    if fake_users.get(body.username) == body.password:
        return {"success": True, "username": body.username}
    raise HTTPException(status_code=401, detail="ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง")

# ── Documents ───────────────────────────────────────────────────
@app.get("/api/documents")
def get_documents():
    return documents_db

@app.post("/api/documents/save")
def save_document(body: SaveDocRequest):
    global documents_db
    for doc in documents_db:
        if doc["id"] == body.doc_id:
            doc["text"] = body.text
            doc["status"] = "เสร็จแล้ว"
            return {"success": True, "doc": doc}
    raise HTTPException(status_code=404, detail="ไม่พบเอกสาร")

# ── Upload + Mock OCR ────────────────────────────────────────────
@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    global documents_db, next_id
    # Mock OCR — swap in TrOCR / EasyOCR here
    samples = [
        "สวัวดีครับ วันนี้พมมานำเสนอ โปรเจคจบครับ",
        "ขอบคุณมากครับ ที่ให้โอกาสผมมาพูด วันนี้",
        "รายงานประจำวัน วันที่ 24 มิตุนายน 2568",
    ]
    ocr_text = random.choice(samples)
    new_doc = {
        "id": next_id,
        "name": file.filename,
        "date": datetime.now().strftime("%-d %b %Y"),
        "status": "เสร็จแล้ว",
        "text": ocr_text,
    }
    documents_db.insert(0, new_doc)
    next_id += 1
    return {"success": True, "doc": new_doc, "ocr_text": ocr_text}

# ── AI: Fix OCR ─────────────────────────────────────────────────
@app.post("/api/fix-ocr")
def fix_ocr(body: OCRRequest):
    msg = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1000,
        system="คุณคือผู้เชี่ยวชาญด้านภาษาไทยและระบบ OCR ตอบเฉพาะ JSON เท่านั้น ห้ามมี markdown หรือข้อความนอก JSON",
        messages=[{
            "role": "user",
            "content": f"""จงนำข้อความดิบจาก OCR นี้มาประมวลผล แล้วตอบเป็น JSON เท่านั้น:
{{
  "cleaned_text": "ข้อความที่แก้ไขแล้ว",
  "modern_translation": "คำแปลหรือ null",
  "confidence_score": 0.0
}}
RAW_TEXT: "{body.raw_text}"
"""
        }]
    )
    raw = msg.content[0].text.strip()
    try:
        return json.loads(raw)
    except Exception:
        return {"cleaned_text": raw, "modern_translation": None, "confidence_score": 0.8}

# ── AI: Spell Check ─────────────────────────────────────────────
@app.post("/api/spell-check")
def spell_check(body: SpellCheckRequest):
    msg = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1000,
        system="คุณคือผู้เชี่ยวชาญตรวจสอบคำผิดภาษาไทย ตอบเฉพาะ JSON เท่านั้น ห้ามมี markdown",
        messages=[{
            "role": "user",
            "content": f"""ตรวจสอบคำผิดในข้อความภาษาไทยนี้ แล้วตอบเป็น JSON:
{{
  "errors": [
    {{
      "wrong": "คำที่ผิด",
      "correct": "คำที่ถูก",
      "suggestion": "คำอธิบายสั้นๆ"
    }}
  ],
  "corrected_text": "ข้อความที่แก้ไขครบแล้ว",
  "error_count": 0
}}
TEXT: "{body.text}"
"""
        }]
    )
    raw = msg.content[0].text.strip()
    try:
        return json.loads(raw)
    except Exception:
        return {"errors": [], "corrected_text": body.text, "error_count": 0}
