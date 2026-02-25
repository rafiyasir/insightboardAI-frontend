"use client";

import { useState } from "react";
import axios from "axios";
import TaskCard from "./components/TaskCard";
import { Task } from "./types/task";
import { TasksResponse } from "./types/tasksResponse";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState<TasksResponse | null>(null);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!transcript.trim()) return;

    setLoading(true);
    setError("");
    setTasks([]);

    try {
      const response = await axios.post<TasksResponse>(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tasks`,
        transcript,
        {
          headers: {
            "Content-Type": "text/plain",
          },
        },
      );

      setTasks(response.data.tasks);
      setMeta(response.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message ?? "Failed to generate tasks.");
      } else {
        setError("Something went wrong.");
      }
    }

    setLoading(false);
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
          {loading ? "Generating..." : "Generate Tasks"}
        </button>

        {error && <p className="text-red-600 mt-4">{error}</p>}

        {meta && (
          <div className="mt-6 bg-white p-4 rounded-lg shadow">
            <p>
              <strong>Task Count:</strong> {meta.taskCount}
            </p>
            <p>
              <strong>Has Cycle:</strong> {meta.hasCycle ? "Yes" : "No"}
            </p>
            <p>
              <strong>Has Duplicates:</strong>{" "}
              {meta.hasDuplicates ? "Yes" : "No"}
            </p>
          </div>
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
