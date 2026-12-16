
from sqlalchemy import Column, Integer, String, ForeignKey, Text, Float
from app.database.connection import Base


class MentorProfile(Base):
    __tablename__ = "mentor_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    expertise = Column(String(255), nullable=True)
    experience = Column(Integer, default=0)
    bio = Column(Text, nullable=True)
    hourly_rate = Column(Float, default=0)

