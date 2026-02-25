"use client";

import { useState, useRef, useEffect } from "react";
import axios from "axios";
import TaskCard from "./components/TaskCard";
import { Task } from "./types/task";
import { JobResponse } from "./types/job";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState("");

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopPolling();
  }, []);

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
        { headers: { "Content-Type": "text/plain" } }
      );
      intervalRef.current = setInterval(async () => {
        try {
          const res = await axios.get<JobResponse>(
            `${process.env.NEXT_PUBLIC_API_URL}/api/jobs/${data.jobId}`
          );

          setStatus(res.data.status);

          if (res.data.status === "completed") {
            setTasks(res.data.result || []);
            setLoading(false);
            stopPolling();
          }

          if (res.data.status === "failed") {
            setError("Job failed.");
            setLoading(false);
            stopPolling();
          }

        } catch {
          setError("Error checking job status.");
          setLoading(false);
          stopPolling();
        }
      }, 3000);

    } catch {
      setError("Failed to create job.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">InsightBoardAI</h1>

        <textarea
          className="w-full border rounded-lg p-4 h-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Paste meeting transcript here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
        />

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Generate Tasks"}
        </button>

        {status === "processing" && (
          <p className="mt-4 text-blue-600">Processing...</p>
        )}

        {error && (
          <p className="mt-4 text-red-600">{error}</p>
        )}

        <div className="mt-8 space-y-4">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      </div>
    </main>
  );
}