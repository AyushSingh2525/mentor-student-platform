
"use client";

import { useState } from "react";
import { API_URL } from "@/lib/api";

interface Mentor {
  id: number;
  full_name: string;
  email: string;
  expertise: string | null;
  experience: number;
  bio: string | null;
  hourly_rate: number;
}

export default function MentorsPage() {
  const [search, setSearch] = useState("");
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [duration, setDuration] = useState("60");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");

  const searchMentors = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/mentors/?search=${encodeURIComponent(search)}`
      );

      if (!response.ok) {
        throw new Error("Unable to fetch mentors.");
      }

      const data = await response.json();
      setMentors(data.mentors);
    } catch {
      setError("Backend se connection nahi ho pa raha hai.");
      setMentors([]);
    } finally {
      setLoading(false);
    }
  };

  const bookSession = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setBookingMessage("");

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      setBookingMessage("Please login as a student first.");
      return;
    }

    if (!selectedMentor) return;

    const selectedDate = new Date(scheduledAt);

    if (selectedDate <= new Date()) {
      setBookingMessage("Please select a future date and time.");
      return;
    }

    setBookingLoading(true);

    try {
      const response = await fetch(`${API_URL}/sessions/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mentor_id: selectedMentor.id,
          topic,
          description,
          scheduled_at: selectedDate.toISOString(),
          duration_minutes: Number(duration),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to create booking."
        );
      }

      setBookingMessage(
        `Booking successful! Session ID: ${data.session_id}. Status: ${data.status}`
      );

      setTopic("");
      setDescription("");
      setScheduledAt("");
      setDuration("60");
    } catch (err) {
      setBookingMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: "1000px", margin: "50px auto", padding: "20px" }}>
      <h1>Find Your Mentor</h1>
      <p>Search mentors by name or expertise.</p>

      <div style={{ display: "flex", gap: "10px", marginTop: "25px" }}>
        <input
          type="text"
          placeholder="Search Python, Java, mentor name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") searchMentors();
          }}
          style={{
            flex: 1,
            padding: "12px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={searchMentors}
          disabled={loading}
          style={{
            padding: "12px 24px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <section style={{ marginTop: "30px" }}>
        {mentors.map((mentor) => (
          <div
            key={mentor.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "10px",
              padding: "20px",
              marginBottom: "15px",
            }}
          >
            <h2>{mentor.full_name}</h2>
            <p>Email: {mentor.email}</p>
            <p>Expertise: {mentor.expertise || "Not added yet"}</p>
            <p>Experience: {mentor.experience} years</p>
            <p>Bio: {mentor.bio || "No bio available"}</p>
            <p>Hourly Rate: ₹{mentor.hourly_rate}</p>

            <button
              onClick={() => {
                setSelectedMentor(mentor);
                setBookingMessage("");
              }}
              style={{
                padding: "10px 20px",
                background: "#16a34a",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Book Session
            </button>
          </div>
        ))}

        {!loading && mentors.length === 0 && !error && (
          <p>No mentors found. Try searching for another name or skill.</p>
        )}
      </section>

      {selectedMentor && (
        <section
          style={{
            marginTop: "30px",
            padding: "25px",
            border: "1px solid #ccc",
            borderRadius: "10px",
          }}
        >
          <h2>Book a Session with {selectedMentor.full_name}</h2>

          <form
            onSubmit={bookSession}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "15px",
              marginTop: "20px",
            }}
          >
            <input
              type="text"
              placeholder="Session topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
              minLength={3}
              style={{ padding: "12px" }}
            />

            <textarea
              placeholder="Describe what you want to learn..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ padding: "12px", minHeight: "80px" }}
            />

            <label>Choose date and time:</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
              style={{ padding: "12px" }}
            />

            <label>Session duration:</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              style={{ padding: "12px" }}
            >
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
              <option value="90">90 minutes</option>
              <option value="120">120 minutes</option>
              <option value="180">180 minutes</option>
            </select>

            <button
              type="submit"
              disabled={bookingLoading}
              style={{
                padding: "12px",
                background: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              {bookingLoading ? "Booking..." : "Confirm Booking"}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedMentor(null);
                setBookingMessage("");
              }}
              style={{
                padding: "10px",
                background: "#eee",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>

            {bookingMessage && (
              <p style={{ color: bookingMessage.startsWith("Booking successful") ? "green" : "red" }}>
                {bookingMessage}
              </p>
            )}
          </form>
        </section>
      )}
    </main>
  );
}
