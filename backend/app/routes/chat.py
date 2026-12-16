
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.chat import ChatMessage
from app.models.session import SessionBooking
from app.core.dependencies import get_current_user


router = APIRouter(prefix="/chat", tags=["Chat"])


class MessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


def verify_session_access(session_id: int, current_user, db: Session):
    booking = db.query(SessionBooking).filter(
        SessionBooking.id == session_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    if current_user.id not in [booking.student_id, booking.mentor_id]:
        raise HTTPException(
            status_code=403,
            detail="You cannot access this chat"
        )

    if booking.status != "accepted":
        raise HTTPException(
            status_code=403,
            detail="Chat is available only for accepted sessions"
        )

    return booking


@router.post("/{session_id}/messages")
def send_message(
    session_id: int,
    data: MessageCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    verify_session_access(session_id, current_user, db)

    message = ChatMessage(
        session_id=session_id,
        sender_id=current_user.id,
        message=data.message.strip()
    )

    if not message.message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    db.add(message)
    db.commit()
    db.refresh(message)

    return {
        "message": "Message sent successfully",
        "data": {
            "id": message.id,
            "session_id": message.session_id,
            "sender_id": message.sender_id,
            "message": message.message,
            "created_at": message.created_at
        }
    }


@router.get("/{session_id}/messages")
def get_messages(
    session_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    verify_session_access(session_id, current_user, db)

    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).all()

    return {
        "total_messages": len(messages),
        "messages": [
            {
                "id": message.id,
                "session_id": message.session_id,
                "sender_id": message.sender_id,
                "message": message.message,
                "created_at": message.created_at
            }
            for message in messages
        ]
    }
