
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

interface CodeDocument {
  session_id: number;
  code: string;
  language: string;
  updated_by: number | null;
  updated_at: string | null;
}

function EditorContent() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const API_URL = "http://127.0.0.1:8000";

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("Loading...");
  const [error, setError] = useState("");

  const dirtyRef = useRef(false);
  const savingRef = useRef(false);
  const codeRef = useRef("");
  const languageRef = useRef("python");

  async function fetchCode() {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/code-editor/${sessionId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load code.");
      }

      if (!dirtyRef.current && !savingRef.current) {
        codeRef.current = data.code;
        languageRef.current = data.language;
        setCode(data.code);
        setLanguage(data.language);
      }

      setError("");
      setSaveStatus("Connected");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load code."
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveCode() {
    const token = sessionStorage.getItem("access_token");

    if (!token || !dirtyRef.current || savingRef.current) return;

    const codeToSave = codeRef.current;
    const languageToSave = languageRef.current;

    savingRef.current = true;
    setSaveStatus("Saving...");

    try {
      const response = await fetch(
        `${API_URL}/code-editor/${sessionId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            code: codeToSave,
            language: languageToSave,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to save code.");
      }

      if (
        codeRef.current === codeToSave &&
        languageRef.current === languageToSave
      ) {
        dirtyRef.current = false;
        setSaveStatus("All changes saved");
      } else {
        setSaveStatus("Saving new changes...");
      }

      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save code."
      );
      setSaveStatus("Save failed");
    } finally {
      savingRef.current = false;
    }
  }

  useEffect(() => {
    fetchCode();

    const refreshInterval = window.setInterval(() => {
      if (!dirtyRef.current && !savingRef.current) {
        fetchCode();
      }
    }, 2000);

    return () => window.clearInterval(refreshInterval);
  }, [sessionId]);

  useEffect(() => {
    if (!dirtyRef.current) return;

    const saveTimer = window.setTimeout(() => {
      saveCode();
    }, 800);

    return () => window.clearTimeout(saveTimer);
  }, [code, language]);

  function handleCodeChange(value: string) {
    codeRef.current = value;
    dirtyRef.current = true;
    setCode(value);
    setSaveStatus("Unsaved changes");
  }

  function handleLanguageChange(value: string) {
    languageRef.current = value;
    dirtyRef.current = true;
    setLanguage(value);
    setSaveStatus("Unsaved changes");
  }

  return (
    <main className="min-h-screen bg-[#080D19] p-6 text-white">

      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-5">

          <div>
            <h1 className="text-2xl font-bold">
              Mentor<span className="text-cyan-400">Connect.</span>
            </h1>

            <p className="mt-2 text-slate-400">
              Shared Code Editor — Session {sessionId}
            </p>
          </div>

          <button
            onClick={() => window.history.back()}
            className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600"
          >
            Back
          </button>

        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">

          <div>
            <label className="text-sm text-slate-400">
              Programming Language
            </label>

            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="mt-2 block rounded-lg border border-slate-600 bg-[#101827] px-4 py-2 text-white"
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <p className="text-sm text-cyan-400">
            {saveStatus}
          </p>

        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-red-400">
            {error}
          </p>
        )}

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-700">

          <div className="flex items-center justify-between bg-[#101827] px-5 py-3">
            <span className="font-semibold text-cyan-400">
              Code Workspace
            </span>

            <span className="text-xs text-slate-400">
              Shared Session
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-slate-400">
              Loading code...
            </div>
          ) : (
            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              placeholder="Start writing your code here..."
              className="min-h-[500px] w-full resize-y bg-[#080D19] p-6 font-mono text-sm leading-7 text-green-300 outline-none"
            />
          )}

        </div>

        <p className="mt-4 text-sm text-slate-400">
          Your changes are automatically saved. Other participants
          can see updates through automatic refresh.
        </p>

      </div>

    </main>
  );
}
export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D19] p-8 text-white">
          Loading Code Editor...
        </div>
      }
    >
      <EditorContent />
    </Suspense>
  );
}