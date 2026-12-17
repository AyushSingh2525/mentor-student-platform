"use client";

import { useState } from "react";
import { API_URL } from "@/lib/api";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    const endpoint =
    role === "student"
      ? `${API_URL}/auth/register/student`
      : `${API_URL}/auth/register/mentor`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Registration failed."
        );
      }

      setMessage(data.message || "Registration successful!");
      setFullName("");
      setEmail("");
      setRole("");
      setPassword("");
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

        <h1 className="mt-8 text-3xl font-bold">
          Create your account
        </h1>

        <p className="mt-2 text-slate-400">
          Join our community and start growing.
        </p>

        <form onSubmit={handleRegister} className="mt-7 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Full name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-[#080D19] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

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
              I want to join as
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-[#080D19] px-4 py-3 text-slate-300 outline-none focus:border-cyan-400"
            >
              <option value="" disabled>Select your role</option>
              <option value="student">Student</option>
              <option value="mentor">Mentor</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Password
            </label>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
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
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <a href="/login" className="font-semibold text-cyan-400">
            Sign in
          </a>
        </p>

        <a
          href="/"
          className="mt-6 block text-center text-sm text-slate-500 hover:text-white"
        >
          ← Back to homepage
        </a>
      </div>
    </main>
  );
}