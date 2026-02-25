"use client";

import { useState, useRef, useEffect } from "react";
import axios from "axios";
// import TaskCard from "./components/TaskCard";
import { Task } from "./types/task";
import { JobResponse } from "./types/job";
import TaskGraph from "./components/TaskGraph";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const pollingActiveRef = useRef(false);

  const pollJob = async (jobId: string, attempt = 1, delay = 500) => {
    if (!pollingActiveRef.current) return;

    try {
      abortRef.current = new AbortController();

      const res = await axios.get<JobResponse>(
        `${process.env.NEXT_PUBLIC_API_URL}/api/jobs/${jobId}`,
        { signal: abortRef.current.signal },
      );

      const { status, result } = res.data;

      setStatus(status);

      if (status === "completed") {
        setTasks(result || []);
        setLoading(false);
        pollingActiveRef.current = false;
        return;
      }

      if (status === "failed") {
        setError("Job failed.");
        setLoading(false);
        pollingActiveRef.current = false;
        return;
      }

      if (attempt > 10) {
        setError("Job timeout.");
        setLoading(false);
        pollingActiveRef.current = false;
        return;
      }
      const nextDelay = Math.min(delay * 1.5, 5000);

      setTimeout(() => {
        pollJob(jobId, attempt + 1, nextDelay);
      }, delay);
    } catch (err) {
      if (axios.isCancel(err)) return;

      setError("Error checking job status.");
      setLoading(false);
      pollingActiveRef.current = false;
    }
  };

  const handleGenerate = async () => {
    if (!transcript.trim()) return;

    setLoading(true);
    setError("");
    setTasks([]);
    setStatus("processing");

    try {
      const { data } = await axios.post<{ jobId: string }>(
        `${process.env.NEXT_PUBLIC_API_URL}/api/jobs`,
        transcript,
        { headers: { "Content-Type": "text/plain" } },
      );

      abortRef.current?.abort();

      pollingActiveRef.current = true;

      pollJob(data.jobId);
    } catch {
      setError("Failed to create job.");
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      pollingActiveRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-8">
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">InsightBoardAI</h1>
            <p className="text-gray-500 mt-2 text-sm">
              Convert your meeting transcript into structured task dependencies.
            </p>
          </header>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerate();
            }}
            className="space-y-6"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="meetingText"
                className="text-sm font-semibold text-gray-700"
              >
                Meeting Transcript
              </label>

              <textarea
                id="meetingText"
                name="meetingText"
                className="w-full h-72 rounded-xl border border-gray-300 bg-gray-50 p-4 text-sm leading-relaxed shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Paste your meeting transcript here..."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="text-sm">
                {status === "processing" && (
                  <span className="text-blue-600">Processing...</span>
                )}
                {error && <span className="text-red-600">{error}</span>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : "Generate Tasks"}
              </button>
            </div>
          </form>
        </div>

        {tasks.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md border p-6">
            <h2 className="text-xl font-semibold mb-4">
              Your Task Dependency Graph
            </h2>

            <TaskGraph tasks={tasks} />
          </div>
        )}
      </div>
    </main>
  );
}
