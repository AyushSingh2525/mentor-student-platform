
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.auth import router as auth_router
from app.routes.mentors import router as mentors_router
from app.routes.sessions import router as sessions_router
from app.routes.chat import router as chat_router
from app.routes.code_editor import router as code_editor_router
from app.routes.video import router as video_router

app = FastAPI(
    title="MentorConnect API",
    description="Backend API for the MentorConnect platform",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://mentor-student-platform-rouge.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(mentors_router)
app.include_router(sessions_router)
app.include_router(chat_router)
app.include_router(code_editor_router)
app.include_router(video_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to MentorConnect API",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "message": "Backend is running successfully",
        "status": "healthy"
    }
