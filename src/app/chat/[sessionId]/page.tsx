
"use client";

import { useEffect, useState, FormEvent } from "react";
import { Suspense } from "react";
import { useParams } from "next/navigation";

interface ChatMessage {
  id: number;
  session_id: number;
  sender_id: number;
  message: string;
  created_at: string;
}

function ChatContent() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL = "http://127.0.0.1:8000";

  async function fetchMessages() {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/chat/${sessionId}/messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load messages.");
      }

      const data = await response.json();
      setMessages(data.messages);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    async function loadUser() {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to verify login.");
        }

        const user = await response.json();
        setUserId(user.id);
      } catch {
        setError("Please login again.");
        setLoading(false);
      }
    }

    loadUser();
    fetchMessages();
     // Automatically refresh messages every 3 seconds
    const refreshInterval = window.setInterval(() => {
      fetchMessages();
    }, 3000);

    return () => {
      window.clearInterval(refreshInterval);
    };
  }, [sessionId]);

  async function handleSendMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = sessionStorage.getItem("access_token");
    const messageText = newMessage.trim();

    if (!token || !messageText) return;

    try {
      const response = await fetch(
        `${API_URL}/chat/${sessionId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: messageText }),
        }
      );

      if (!response.ok) {
        throw new Error("Message could not be sent.");
      }

      setNewMessage("");
      await fetchMessages();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <main style={{ maxWidth: "800px", margin: "40px auto", padding: "20px" }}>
      <h1>MentorConnect Chat</h1>
      <p>Session ID: {sessionId}</p>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
          minHeight: "350px",
          marginTop: "20px",
        }}
      >
        {loading && <p>Loading messages...</p>}

        {error && <p style={{ color: "red" }}>{error}</p>}

        {!loading && messages.length === 0 && (
          <p>No messages yet. Start the conversation!</p>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              textAlign: msg.sender_id === userId ? "right" : "left",
              marginBottom: "15px",
            }}
          >
            <div
              style={{
                display: "inline-block",
                background: msg.sender_id === userId ? "#dbeafe" : "#f1f5f9",
                color: "#111827",
                padding: "12px 16px",
                borderRadius: "10px",
                maxWidth: "80%",
                fontSize: "15px",
                fontWeight: 500,
                lineHeight: "1.6",
                textAlign: "left",
                overflowWrap: "anywhere",
              }}
            >
              <span style={{ color: "#111827" }}>
                {msg.message}
              </span>
            </div>
            <div style={{ fontSize: "11px", color: "#777", marginTop: "4px" }}>
              {new Date(msg.created_at).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSendMessage}
        style={{ display: "flex", gap: "10px", marginTop: "15px" }}
      >
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          style={{
            flex: 1,
            padding: "12px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            color: "#111827",
            background: "#ffffff",
          }}
        />

        <button
          type="submit"
          disabled={!newMessage.trim()}
          style={{
            padding: "12px 20px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </form>

      <button
        onClick={fetchMessages}
        style={{ marginTop: "15px", padding: "8px 15px" }}
      >
        Refresh Messages
      </button>
    </main>
  );
}
export default function ChatPage() {
  return (
    <Suspense fallback={<p>Loading chat...</p>}>
      <ChatContent />
    </Suspense>
  );
}