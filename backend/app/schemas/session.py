from datetime import datetime
from pydantic import BaseModel, Field


class SessionCreate(BaseModel):
    mentor_id: int
    topic: str = Field(min_length=3, max_length=255)
    description: str | None = None
    scheduled_at: datetime
    duration_minutes: int = Field(default=60, ge=30, le=180)


class SessionStatusUpdate(BaseModel):
    status: str = Field(pattern="^(accepted|rejected)$")
    