import { Task } from "./task";

export interface TasksResponse {
  tasks: Task[];
  taskCount: number;
  hasCycle: boolean;
  hasDuplicates: boolean;
}