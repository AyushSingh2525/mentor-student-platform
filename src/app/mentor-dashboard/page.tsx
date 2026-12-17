
"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
}

interface Session {
  id: number;
  student_id: number;
  mentor_id: number;
  topic: string;
  description: string | null;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
}

export default function MentorDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          sessionStorage.clear();
          window.location.href = "/login";
          return;
        }

        const data = await response.json();

        if (data.role !== "mentor") {
          window.location.href = "/login";
          return;
        }

        setUser(data);
        await fetchSessions(token);
      } catch {
        alert("Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const fetchSessions = async (token: string) => {
    setSessionLoading(true);
    setSessionError("");

    try {
      const response = await fetch(
        `${API_URL}/sessions/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load sessions.");
      }

      const data = await response.json();
      setSessions(data.sessions);
    } catch {
      setSessionError("Unable to load your session requests.");
    } finally {
      setSessionLoading(false);
    }
  };

  const updateSessionStatus = async (
    sessionId: number,
    status: "accepted" | "rejected"
  ) => {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setActionLoading(sessionId);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/sessions/${sessionId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to update session.");
      }

      setMessage(`Session ${sessionId} ${status} successfully!`);

      await fetchSessions(token);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D19] text-white">
        Loading dashboard...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080D19] text-white">

      <nav className="flex items-center justify-between border-b border-slate-800 px-8 py-5">
        <h1 className="text-2xl font-bold">
          Mentor<span className="text-cyan-400">Connect.</span>
        </h1>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-red-500 px-5 py-2 font-semibold text-white hover:bg-red-600"
        >
          Logout
        </button>
      </nav>

      <section className="px-8 py-12">

        <h2 className="text-3xl font-bold">
          Welcome, {user?.full_name}! 👋
        </h2>

        <p className="mt-3 text-slate-400">
          Manage your mentoring activities and help students grow.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">

          <div className="rounded-xl border border-slate-800 bg-[#101827] p-6">
            <h3 className="text-xl font-semibold text-cyan-400">
              My Students
            </h3>
            <p className="mt-3 text-slate-400">
              {new Set(sessions.map((session) => session.student_id)).size} students connected with you.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#101827] p-6">
            <h3 className="text-xl font-semibold text-cyan-400">
              My Sessions
            </h3>
            <p className="mt-3 text-slate-400">
              {sessions.length} mentoring session(s).
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#101827] p-6">
            <h3 className="text-xl font-semibold text-cyan-400">
              Messages
            </h3>
            <p className="mt-3 text-slate-400">
              Communicate with your students.
            </p>
          </div>

        </div>

        {/* Session Requests */}
        <div className="mt-10 rounded-xl border border-slate-800 bg-[#101827] p-6">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-2xl font-semibold">
              Session Requests
            </h3>

            <button
              onClick={() => {
                const token = sessionStorage.getItem("access_token");
                if (token) fetchSessions(token);
              }}
              disabled={sessionLoading}
              className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              {sessionLoading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {message && (
            <p className="mt-5 text-cyan-400">{message}</p>
          )}

          {sessionError && (
            <p className="mt-5 text-red-400">{sessionError}</p>
          )}

          {sessionLoading && sessions.length === 0 && (
            <p className="mt-5 text-slate-400">
              Loading session requests...
            </p>
          )}

          {!sessionLoading && sessions.length === 0 && !sessionError && (
            <p className="mt-5 text-slate-400">
              No session requests yet.
            </p>
          )}

          <div className="mt-6 grid gap-5 md:grid-cols-2">

            {sessions.map((session) => (
              <div
                key={session.id}
                className="rounded-xl border border-slate-700 bg-[#080D19] p-5"
              >

                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-lg font-bold text-cyan-400">
                    {session.topic}
                  </h4>

                  <span className="rounded-full bg-slate-700 px-3 py-1 text-xs font-semibold">
                    {session.status.toUpperCase()}
                  </span>
                </div>

                <p className="mt-4 text-slate-400">
                  Session ID: <span className="text-white">{session.id}</span>
                </p>

                <p className="mt-2 text-slate-400">
                  Student ID: <span className="text-white">{session.student_id}</span>
                </p>

                <p className="mt-2 text-slate-400">
                  Date: <span className="text-white">
                    {new Date(session.scheduled_at).toLocaleString()}
                  </span>
                </p>

                <p className="mt-2 text-slate-400">
                  Duration: <span className="text-white">
                    {session.duration_minutes} minutes
                  </span>
                </p>

                <p className="mt-2 text-slate-400">
                  Description: <span className="text-white">
                    {session.description || "No description"}
                  </span>
                </p>

                {session.status === "pending" && (
                  <div className="mt-5 flex gap-3">

                    <button
                      onClick={() =>
                        updateSessionStatus(session.id, "accepted")
                      }
                      disabled={actionLoading === session.id}
                      className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-500 disabled:opacity-50"
                    >
                      {actionLoading === session.id ? "Please wait..." : "Accept"}
                    </button>

                    <button
                      onClick={() =>
                        updateSessionStatus(session.id, "rejected")
                      }
                      disabled={actionLoading === session.id}
                      className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
                {session.status === "accepted" && (
                  <div className="mt-5 flex flex-col gap-3">
                  <button
                    onClick={() => {
                      window.location.href = `/chat/${session.id}`;
                    }}
                  className="w-full rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400">
                    Open Chat →
                  </button>

                  <button
                    onClick={() => {
                      window.location.href = `/editor/${session.id}`;
                    }}
                  className="w-full rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-white hover:bg-emerald-400">
                    Open Code Editor →
                  </button>

                  <button
                    onClick={() => {
                      window.location.href = `/video/${session.id}`;
                    }}
                    className="w-full rounded-lg bg-purple-600 px-4 py-3 font-semibold text-white hover:bg-purple-500"
                  >
                    Join Video Call →
                  </button>
                  </div>
                )}
              </div>
            ))}

          </div>

        </div>

        {/* Profile */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-[#101827] p-6">

          <h3 className="text-lg font-semibold">Your Profile</h3>

          <p className="mt-4 text-slate-400">
            Name: <span className="text-white">{user?.full_name}</span>
          </p>

          <p className="mt-2 text-slate-400">
            Email: <span className="text-white">{user?.email}</span>
          </p>

          <p className="mt-2 text-slate-400">
            Role: <span className="text-cyan-400">{user?.role}</span>
          </p>

        </div>

      </section>
    </main>
  );
}
