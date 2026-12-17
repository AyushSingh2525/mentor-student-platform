
"use client";

import { useState } from "react";
import { API_URL } from "@/lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }

      // Store JWT token for this browser session
      sessionStorage.setItem("access_token", data.access_token);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      setMessage("Login successful! Redirecting...");

      if (data.user.role === "student") {
        window.location.href = "/student-dashboard";
      } else if (data.user.role === "mentor") {
        window.location.href = "/mentor-dashboard";
      } else {
        setMessage("Invalid user role.");
      }

      // Dashboard redirects will be added after dashboard pages are created.
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080D19] px-6 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#101827] p-8 shadow-2xl">

        <a href="/" className="text-2xl font-bold">
          Mentor<span className="text-cyan-400">Connect.</span>
        </a>

        <h1 className="mt-10 text-3xl font-bold">
          Welcome back
        </h1>

        <p className="mt-2 text-slate-400">
          Sign in to continue your learning journey.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Email address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-[#080D19] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-[#080D19] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          {message && (
            <p className="text-sm text-cyan-400" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-400 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <a href="/register" className="font-semibold text-cyan-400">
            Create account
          </a>
        </p>

        <a href="/" className="mt-6 block text-center text-sm text-slate-500 hover:text-white">
          ← Back to homepage
        </a>
      </div>
    </main>
  );
}
