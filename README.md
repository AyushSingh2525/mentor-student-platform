# MentorConnect – Mentor & Student Platform

## 📌 About the Project

MentorConnect is a web-based platform designed to connect students with experienced mentors. It helps students find suitable mentors, book mentoring sessions, and receive guidance to improve their technical and professional skills.

The platform provides separate dashboards for students and mentors, making the mentoring process easier to manage.

## 🎯 Project Objectives

- Connect students with experienced mentors.
- Help students discover mentors based on their expertise.
- Allow students to request mentoring sessions.
- Enable mentors to manage and accept session requests.
- Provide role-based authentication for students and mentors.

## 🚀 Features

### Student Features
- Student registration and login.
- Student dashboard.
- Browse and search mentors.
- View mentor information and expertise.
- Request mentoring sessions.
- Track session requests.

### Mentor Features
- Mentor registration and login.
- Mentor dashboard.
- Create and update mentor profiles.
- Display expertise, experience, bio, and hourly rate.
- View student session requests.
- Accept session requests.

### Authentication & Security
- JWT-based authentication.
- Password hashing.
- Role-based access control.
- Protected API endpoints.

## 🛠️ Technologies Used

### Frontend
- Next.js
- React.js
- TypeScript
- HTML
- CSS

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### Database
- Supabase
- PostgreSQL

### Authentication
- JSON Web Tokens (JWT)
- Argon2 Password Hashing

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman / Swagger UI

## 📂 Project Structure

```text
mentor-student-platform/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── mentors.py
│   │   │   └── sessions.py
│   │   ├── models/
│   │   └── schemas/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   └── app/
|   |        └── chat/
|   |        └──editor/
|   |        └──student-dashboard/
|   |        └── register/
|   |        └── mentor-dashboard/
|   |        └── mentors/
|   |        └── video
|   |        └──login
│   ├── public/
│   ├── package.json
│   └── layout.tsx
|   └──page.tsx
|   └──globals.css
│
└── README.md
└──.env
└──.gitignore

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd mentor-student-platform
```

### 2. Backend Setup

Open the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Configure your environment variables in a `.env` file according to your backend configuration.

Start the backend server:

```bash
uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application:

http://localhost:3000

## 🗄️ Database

MentorConnect uses Supabase PostgreSQL as its database.

The main database entities include:

- Users
- Student Profiles
- Mentor Profiles
- Mentoring Sessions

## 🔐 Authentication Flow

1. Users register as either a student or mentor.
2. Passwords are securely hashed before storage.
3. Users log in using their registered credentials.
4. The backend generates a JWT access token.
5. Protected APIs verify the token and user role.
6. Users access their respective dashboards.

## 🔮 Future Enhancements

- Real-time chat between students and mentors.
- Integrated video calling.
- Collaborative code editor.
- Advanced mentor search and filtering.
- Session scheduling and notifications.
- Improved user experience and interface.

## 👨‍💻 Project Information

**Project Name:** MentorConnect

**Project Type:** Full-Stack Web Application

**Frontend:** Next.js

**Backend:** FastAPI

**Database:** Supabase PostgreSQL

**Developed By:** Ayush

## 📄 License

This project was developed for educational and learning purposes.
