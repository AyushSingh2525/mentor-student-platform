
from sqlalchemy import Column, Integer, String, ForeignKey, Text
from app.database.connection import Base


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    college = Column(String(150), nullable=True)
    course = Column(String(100), nullable=True)
    skills = Column(Text, nullable=True)
    bio = Column(Text, nullable=True)

