
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text
from sqlalchemy.sql import func

from app.database.connection import Base


class SessionBooking(Base):
    __tablename__ = "session_bookings"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    mentor_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    topic = Column(String(255), nullable=False)

    description = Column(Text, nullable=True)

    scheduled_at = Column(DateTime(timezone=True), nullable=False)

    duration_minutes = Column(Integer, default=60, nullable=False)

    status = Column(String(20), default="pending", nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
