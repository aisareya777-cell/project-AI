# Smart Handwriting OCR — FastAPI + React

## โครงสร้างโปรเจค
```
ocr-app/
├── backend/
│   ├── main.py            # FastAPI server
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api.js          # API helper
    │   ├── App.jsx         # Root + Sidebar
    │   ├── index.css       # Global styles
    │   ├── main.jsx        # Entry point
    │   └── pages/
    │       ├── Login.jsx
    │       ├── Dashboard.jsx
    │       └── Workspace.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## วิธีรัน

### 1. Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
export ANTHROPIC_API_KEY="sk-ant-xxxxxxxx"   # ใส่ API Key ของคุณ
uvicorn main:app --reload --port 8000
```
API จะพร้อมที่ http://localhost:8000
Docs อัตโนมัติที่ http://localhost:8000/docs

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
เปิดเบราว์เซอร์ที่ http://localhost:5173

## ล็อกอินทดสอบ
- Username: `admin` / Password: `1234`
- Username: `user` / Password: `pass`

## API Endpoints
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| POST | /api/login | เข้าสู่ระบบ |
| GET | /api/documents | ดึงรายการเอกสาร |
| POST | /api/upload | อัปโหลดไฟล์ + Mock OCR |
| POST | /api/documents/save | บันทึกข้อความ |
| POST | /api/fix-ocr | AI แก้ไขข้อความ OCR |
| POST | /api/spell-check | AI ตรวจสอบคำผิด |

## เพิ่ม TrOCR จริง
ใน `backend/main.py` แก้ฟังก์ชัน `process_ocr()`:
```python
from transformers import TrOCRProcessor, VisionEncoderDecoderModel
from PIL import Image
import io

processor = TrOCRProcessor.from_pretrained("microsoft/trocr-base-handwritten")
model = VisionEncoderDecoderModel.from_pretrained("microsoft/trocr-base-handwritten")

def process_ocr_real(image_bytes: bytes) -> str:
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    pixel_values = processor(image, return_tensors="pt").pixel_values
    generated_ids = model.generate(pixel_values)
    return processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
```
