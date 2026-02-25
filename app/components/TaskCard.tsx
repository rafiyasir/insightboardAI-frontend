import { Task } from "../types/task";

interface Props {
  task: Task;
}

export default function TaskCard({ task }: Props) {
  const statusColor =
    task.status === "Blocked/Error"
      ? "bg-red-100 border-red-400"
      : "bg-green-100 border-green-400";

  const priorityColor =
    task.priority === "high"
      ? "text-red-600"
      : task.priority === "medium"
      ? "text-yellow-600"
      : "text-green-600";

  return (
    <div className={`border p-4 rounded-lg shadow-sm ${statusColor}`}>
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">{task.id}</h3>
        <span className={`font-medium ${priorityColor}`}>
          {task.priority.toUpperCase()}
        </span>
      </div>

      <p className="mt-2 text-gray-700">{task.description}</p>

      <p className="mt-2 text-sm">
        <span className="font-medium">Dependencies:</span>{" "}
        {task.dependencies.length > 0
          ? task.dependencies.join(", ")
          : "None"}
      </p>

      <p className="mt-1 text-sm font-medium">
        Status: {task.status}
      </p>
    </div>
  );
}