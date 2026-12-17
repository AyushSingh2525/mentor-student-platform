
import asyncio

import jwt
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.core.security import verify_access_token
from app.models.user import User
from app.models.session import SessionBooking


router = APIRouter(prefix="/video", tags=["Video Calling"])


class VideoConnectionManager:
    def __init__(self):
        self.rooms = {}
        self.lock = asyncio.Lock()

    async def connect(self, session_id: int, user_id: int, websocket: WebSocket):
        async with self.lock:
            room = self.rooms.setdefault(session_id, {})

            if len(room) >= 2 or user_id in room:
                return False, []

            existing_connections = list(room.values())
            room[user_id] = websocket

            return True, existing_connections

    async def disconnect(self, session_id: int, user_id: int):
        async with self.lock:
            room = self.rooms.get(session_id, {})

            room.pop(user_id, None)
            remaining = list(room.values())

            if not room:
                self.rooms.pop(session_id, None)

            return remaining

    async def send_to_peers(self, session_id: int, sender_id: int, message: dict):
        async with self.lock:
            peers = [
                websocket
                for user_id, websocket in self.rooms.get(session_id, {}).items()
                if user_id != sender_id
            ]

        for peer in peers:
            try:
                await peer.send_json(message)
            except Exception:
                pass


manager = VideoConnectionManager()


@router.websocket("/ws/{session_id}")
async def video_signaling(websocket: WebSocket, session_id: int):

    await websocket.accept()

    user_id = None
    connected = False

    try:
        # Step 1: Authenticate using the first WebSocket message
        auth_message = await websocket.receive_json()

        if auth_message.get("type") != "auth":
            await websocket.close(code=1008, reason="Authentication required")
            return

        token = auth_message.get("token")

        if not token:
            await websocket.close(code=1008, reason="Token missing")
            return

        try:
            payload = verify_access_token(token)
            user_id = int(payload.get("sub"))
        except (jwt.InvalidTokenError, TypeError, ValueError):
            await websocket.close(code=1008, reason="Invalid or expired token")
            return

        # Step 2: Verify user and accepted session
        db: Session = SessionLocal()

        try:
            user = db.query(User).filter(
                User.id == user_id,
                User.is_active == True
            ).first()

            booking = db.query(SessionBooking).filter(
                SessionBooking.id == session_id
            ).first()

            if not user or not booking:
                await websocket.close(code=1008, reason="User or session not found")
                return

            if user_id not in [booking.student_id, booking.mentor_id]:
                await websocket.close(code=1008, reason="You are not part of this session")
                return

            if booking.status != "accepted":
                await websocket.close(code=1008, reason="Session is not accepted")
                return

        finally:
            db.close()

        # Step 3: Join the video room
        success, existing_connections = await manager.connect(
            session_id,
            user_id,
            websocket
        )

        if not success:
            await websocket.close(code=1008, reason="Room is full or already connected")
            return

        connected = True

        await websocket.send_json({
            "type": "joined",
            "message": "Successfully joined video room"
        })

        for peer in existing_connections:
            await peer.send_json({
                "type": "peer-joined"
            })

        # Step 4: Relay WebRTC signaling messages
        while True:
            message = await websocket.receive_json()

            message_type = message.get("type")

            if message_type not in [
                "offer",
                "answer",
                "ice-candidate",
                "hangup"
            ]:
                continue

            await manager.send_to_peers(
                session_id,
                user_id,
                message
            )

            if message_type == "hangup":
                break

    except WebSocketDisconnect:
        pass

    except Exception:
        pass

    finally:
        if connected and user_id is not None:
            remaining_peers = await manager.disconnect(
                session_id,
                user_id
            )

            for peer in remaining_peers:
                try:
                    await peer.send_json({
                        "type": "peer-disconnected"
                    })
                except Exception:
                    pass
