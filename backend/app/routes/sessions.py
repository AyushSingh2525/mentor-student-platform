from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.session import SessionBooking
from app.models.user import User
from app.schemas.session import SessionCreate, SessionStatusUpdate
from app.core.dependencies import require_role, get_current_user

router = APIRouter(prefix="/sessions", tags=["Sessions"])


# 1. Student books a session
@router.post("/")
def create_session(
    data: SessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("student"))
):
    mentor = db.query(User).filter(
        User.id == data.mentor_id,
        User.role == "mentor",
        User.is_active == True
    ).first()

    if not mentor:
        raise HTTPException(status_code=404, detail="Mentor not found")

    if mentor.id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot book yourself")

    if data.scheduled_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Choose a future date and time")

    booking = SessionBooking(
        student_id=current_user.id,
        mentor_id=mentor.id,
        topic=data.topic,
        description=data.description,
        scheduled_at=data.scheduled_at,
        duration_minutes=data.duration_minutes,
        status="pending"
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return {
        "message": "Session booking request created successfully",
        "session_id": booking.id,
        "status": booking.status
    }


# 2. Student or mentor views their own sessions
@router.get("/")
def get_my_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "student":
        query = db.query(SessionBooking).filter(
            SessionBooking.student_id == current_user.id
        )
    elif current_user.role == "mentor":
        query = db.query(SessionBooking).filter(
            SessionBooking.mentor_id == current_user.id
        )
    else:
        raise HTTPException(status_code=403, detail="Access denied")

    sessions = query.order_by(SessionBooking.created_at.desc()).all()

    return {
        "total_sessions": len(sessions),
        "sessions": [
            {
                "id": session.id,
                "student_id": session.student_id,
                "mentor_id": session.mentor_id,
                "topic": session.topic,
                "description": session.description,
                "scheduled_at": session.scheduled_at,
                "duration_minutes": session.duration_minutes,
                "status": session.status
            }
            for session in sessions
        ]
    }


# 3. Mentor accepts or rejects a booking
@router.patch("/{session_id}/status")
def update_session_status(
    session_id: int,
    data: SessionStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("mentor"))
):
    booking = db.query(SessionBooking).filter(
    SessionBooking.id == session_id
).first()

    if not booking:
        raise HTTPException(status_code=404, detail="Session ID does not exist")

    if booking.mentor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail=f"This booking belongs to mentor ID {booking.mentor_id}, not your account"
        )

    if booking.status != "pending":
        raise HTTPException(status_code=400, detail="This request has already been processed")

    booking.status = data.status
    db.commit()
    db.refresh(booking)

    return {
        "message": f"Session {booking.status} successfully",
        "session_id": booking.id,
        "status": booking.status
    }