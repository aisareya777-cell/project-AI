from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from database import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)

    filename = Column(String(255))

    ocr_text = Column(Text)

    ai_text = Column(Text)

    created_at = Column(DateTime, default=datetime.utcnow)