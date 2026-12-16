
from pydantic import BaseModel, EmailStr, Field


class MentorRegister(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class MentorProfileUpdate(BaseModel):
    expertise: str = Field(min_length=2, max_length=255)
    experience: int = Field(ge=0, le=50)
    bio: str = Field(min_length=10, max_length=1000)
    hourly_rate: float = Field(ge=0, le=100000)
