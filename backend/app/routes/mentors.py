
from fastapi import APIRouter, Depends, Query,HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database.connection import get_db
from app.models.user import User
from app.models.mentor import MentorProfile
from app.core.dependencies import require_role
from app.schemas.mentor import MentorProfileUpdate

router = APIRouter(
    prefix="/mentors",
    tags=["Mentors"]
)


# Search mentors
@router.get("/")
def search_mentors(
    search: str | None = Query(default=None, min_length=1),
    db: Session = Depends(get_db)
):
    query = (
        db.query(User, MentorProfile)
        .join(MentorProfile, User.id == MentorProfile.user_id)
        .filter(
            User.role == "mentor",
            User.is_active == True
        )
    )

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                User.full_name.ilike(search_term),
                MentorProfile.expertise.ilike(search_term)
            )
        )

    mentors = query.all()

    results = []

    for user, profile in mentors:
        results.append({
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "expertise": profile.expertise,
            "experience": profile.experience,
            "bio": profile.bio,
            "hourly_rate": profile.hourly_rate
        })

    return {
        "total_mentors": len(results),
        "mentors": results
    }


# Update logged-in mentor profile
@router.put("/me/profile")
def update_mentor_profile(
    profile_data: MentorProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("mentor"))
):
    profile = db.query(MentorProfile).filter(
        MentorProfile.user_id == current_user.id
    ).first()

    if profile is None:
        profile = MentorProfile(user_id=current_user.id)
        db.add(profile)
        db.flush()

    profile.expertise = profile_data.expertise
    profile.experience = profile_data.experience
    profile.bio = profile_data.bio
    profile.hourly_rate = profile_data.hourly_rate

    db.commit()
    db.refresh(profile)

    return {
        "message": "Mentor profile updated successfully",
        "expertise": profile.expertise,
        "experience": profile.experience,
        "bio": profile.bio,
        "hourly_rate": profile.hourly_rate
    }
# Get logged-in mentor profile
@router.get("/me/profile")
def get_mentor_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("mentor"))
):
    profile = db.query(MentorProfile).filter(
        MentorProfile.user_id == current_user.id
    ).first()

    if profile is None:
        return {
            "expertise": "",
            "experience": 0,
            "bio": "",
            "hourly_rate": 0
        }

    return {
        "expertise": profile.expertise or "",
        "experience": profile.experience or 0,
        "bio": profile.bio or "",
        "hourly_rate": profile.hourly_rate or 0
    }