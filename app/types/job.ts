import { Task } from "./task";

export interface JobResponse {
  jobId: string;
  status: "processing" | "completed" | "failed";
  result: Task[] | null;
}