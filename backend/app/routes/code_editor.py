
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.code_document import CodeDocument
from app.models.session import SessionBooking
from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/code-editor",
    tags=["Code Editor"]
)


class CodeDocumentUpdate(BaseModel):
    code: str = Field(max_length=100000)
    language: str = Field(default="python", min_length=1, max_length=50)


def verify_editor_access(session_id: int, current_user, db: Session):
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
            detail="You cannot access this code editor"
        )

    if booking.status != "accepted":
        raise HTTPException(
            status_code=403,
            detail="Code editor is available only for accepted sessions"
        )

    return booking


@router.get("/{session_id}")
def get_code_document(
    session_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    verify_editor_access(session_id, current_user, db)

    document = db.query(CodeDocument).filter(
        CodeDocument.session_id == session_id
    ).first()

    if not document:
        return {
            "session_id": session_id,
            "code": "",
            "language": "python",
            "updated_by": None,
            "updated_at": None
        }

    return {
        "session_id": document.session_id,
        "code": document.code,
        "language": document.language,
        "updated_by": document.updated_by,
        "updated_at": document.updated_at
    }


@router.put("/{session_id}")
def save_code_document(
    session_id: int,
    data: CodeDocumentUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    verify_editor_access(session_id, current_user, db)

    document = db.query(CodeDocument).filter(
        CodeDocument.session_id == session_id
    ).first()

    if document:
        document.code = data.code
        document.language = data.language
        document.updated_by = current_user.id
    else:
        document = CodeDocument(
            session_id=session_id,
            code=data.code,
            language=data.language,
            updated_by=current_user.id
        )
        db.add(document)

    db.commit()
    db.refresh(document)

    return {
        "message": "Code saved successfully",
        "session_id": document.session_id,
        "code": document.code,
        "language": document.language,
        "updated_by": document.updated_by,
        "updated_at": document.updated_at
    }
