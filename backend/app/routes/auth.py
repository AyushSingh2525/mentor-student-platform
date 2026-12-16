
from fastapi import APIRouter, Depends, HTTPException, status
from app.models.mentor import MentorProfile
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user, require_role
from app.database.connection import get_db
from app.models.user import User
from app.schemas.student import StudentRegister
from app.schemas.mentor import MentorRegister
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)

from app.schemas.auth import LoginRequest

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post("/register/student", status_code=status.HTTP_201_CREATED)
def register_student(
    user_data: StudentRegister,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        role="student"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Student registered successfully",
        "user_id": new_user.id,
        "role": new_user.role
    }

@router.post("/register/mentor", status_code=status.HTTP_201_CREATED)
def register_mentor(
    user_data: MentorRegister,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        role="mentor"
    )

    db.add(new_user)
    db.flush()

    new_mentor_profile = MentorProfile(
        user_id=new_user.id
    )

    db.add(new_mentor_profile)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Mentor registered successfully",
        "user_id": new_user.id,
        "role": new_user.role,
        "profile_created": True
    }


@router.post("/login")
def login(
    user_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive"
        )

    access_token = create_access_token(user.id)

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role
        }
    }


@router.get("/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": current_user.is_active
    }

@router.get("/student-only")
def student_only(
    current_user: User = Depends(require_role("student"))
):
    return {
        "message": "Welcome, Student! Access granted.",
        "role": current_user.role
    }

@router.get("/mentor-only")
def mentor_only(
    current_user: User = Depends(require_role("mentor"))
):
    return {
        "message": "Welcome, Mentor! Access granted.",
        "role": current_user.role
    }

