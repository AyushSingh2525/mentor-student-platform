
from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.types import DateTime

from app.database.connection import Base


class CodeDocument(Base):
    __tablename__ = "session_code_documents"

    session_id = Column(
        Integer,
        ForeignKey("session_bookings.id", ondelete="CASCADE"),
        primary_key=True
    )

    code = Column(Text, nullable=False, default="")

    language = Column(
        String(50),
        nullable=False,
        default="python"
    )

    updated_by = Column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
