"use client";

import React, { useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  Node,
  Edge,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { Task } from "../types/task";

interface Props {
  tasks: Task[];
}

export default function TaskGraph({ tasks }: Props) {
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  const nodes: Node[] = useMemo(() => {
    const taskMap = new Map(tasks.map((t) => [t.id, t]));

    const isReady = (task: Task) =>
      task.dependencies.every((dep) => completed.has(dep));

    const depthCache: Record<string, number> = {};

    const computeDepth = (task: Task, visiting = new Set<string>()): number => {
      if (depthCache[task.id] !== undefined) return depthCache[task.id];

      if (visiting.has(task.id)) return 0;

      if (!task.dependencies.length) {
        depthCache[task.id] = 0;
        return 0;
      }

      visiting.add(task.id);

      const depth =
        1 +
        Math.max(
          ...task.dependencies.map((dep) => {
            const depTask = taskMap.get(dep);
            if (!depTask) return 0;
            return computeDepth(depTask, visiting);
          }),
        );

      visiting.delete(task.id);
      depthCache[task.id] = depth;

      return depth;
    };

    const depthMap: Record<string, number> = {};
    tasks.forEach((task) => {
      depthMap[task.id] = computeDepth(task);
    });

    const levels: Record<number, Task[]> = {};

    tasks.forEach((task) => {
      const depth = depthMap[task.id];
      if (!levels[depth]) levels[depth] = [];
      levels[depth].push(task);
    });

    return tasks.map((task) => {
      const depth = depthMap[task.id];
      const levelIndex = levels[depth].indexOf(task);

      const ready = isReady(task);
      const isCompleted = completed.has(task.id);
      const isError = task.status === "Blocked/Error";

      let bgColor = "#dcfce7"; // Ready - green
      let borderColor = "#22c55e";

      if (isError) {
        bgColor = "#fee2e2"; // Error - red
        borderColor = "#ef4444";
      } else if (!ready) {
        bgColor = "#fef9c3"; // Waiting - yellow
        borderColor = "#eab308";
      }

      return {
        id: task.id,
        position: {
          x: depth * 350,
          y: levelIndex * 180,
        },
        style: {
          background: bgColor,
          border: `2px solid ${borderColor}`,
          borderRadius: 16,
          width: 260,
          padding: 12,
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        },
        data: {
          label: (
            <div className="text-sm">
              <div className="font-bold text-gray-800 mb-1">{task.id}</div>

              <div className="text-gray-700 mb-2">{task.description}</div>

              {isError && (
                <div className="text-xs text-red-600 font-semibold mb-2">
                  Blocked due to dependency issue
                </div>
              )}

              <button
                className={`mt-2 px-3 py-1 text-xs rounded-full transition ${
                  isCompleted
                    ? "bg-gray-400 text-white cursor-not-allowed"
                    : ready && !isError
                      ? "bg-blue-600 hover:bg-blue-700 text-white"
                      : "bg-gray-200 text-gray-500 cursor-not-allowed"
                }`}
                disabled={!ready || isCompleted || isError}
                onClick={() => {
                  if (!ready || isCompleted || isError) return;

                  const newSet = new Set(completed);
                  newSet.add(task.id);
                  setCompleted(newSet);
                }}
              >
                {isCompleted ? "Completed" : "Complete"}
              </button>
            </div>
          ),
        },
      };
    });
  }, [tasks, completed]);

  const edges: Edge[] = useMemo(() => {
    const result: Edge[] = [];

    tasks.forEach((task) => {
      task.dependencies.forEach((dep) => {
        result.push({
          id: `${dep}-${task.id}`,
          source: dep,
          target: task.id,
          type: "smoothstep",
          markerEnd: {
            type: MarkerType.ArrowClosed,
          },
          style: {
            stroke: "#94a3b8",
            strokeWidth: 2,
          },
        });
      });
    });

    return result;
  }, [tasks]);

  return (
    <div>
      <div className="mb-4 flex gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-200 border border-green-500 rounded" />
          Ready
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-200 border border-yellow-500 rounded" />
          Waiting
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-200 border border-red-500 rounded" />
          Error
        </div>
      </div>

      <div className="w-full h-[650px] overflow-auto">
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background gap={16} size={1} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}