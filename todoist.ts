import { TodoistApi, Task, Project } from "@doist/todoist-api-typescript";
import type { TaskSummary, ProjectSummary, DailySummary } from "../types.js";

let apiClient: TodoistApi | null = null;

export function getClient(): TodoistApi {
  if (!apiClient) {
    const token = process.env.TODOIST_API_TOKEN;
    if (!token) {
      throw new Error(
        "TODOIST_API_TOKEN environment variable is not set. " +
        "Get your token from Todoist Settings > Integrations > Developer."
      );
    }
    apiClient = new TodoistApi(token);
  }
  return apiClient;
}

export function formatTask(task: Task): TaskSummary {
  return {
    id: task.id,
    content: task.content,
    description: task.description ?? "",
    priority: task.priority,
    due: task.due?.string ?? task.due?.date,
    project_id: task.projectId ?? undefined,
    labels: task.labels ?? [],
    is_completed: task.isCompleted,
    url: task.url,
  };
}

export function formatProject(project: Project): ProjectSummary {
  return {
    id: project.id,
    name: project.name,
    color: project.color,
    is_inbox_project: project.isInboxProject ?? false,
    is_favorite: project.isFavorite ?? false,
  };
}

export function priorityLabel(p: number): string {
  const labels: Record<number, string> = { 4: "P1 (urgent)", 3: "P2 (high)", 2: "P3 (medium)", 1: "P4 (normal)" };
  return labels[p] ?? "P4 (normal)";
}

export async function buildDailySummary(): Promise<DailySummary> {
  const client = getClient();
  const today = new Date().toISOString().split("T")[0];

  const allTasks = await client.getTasks();
  const open = allTasks.filter((t: Task) => !t.isCompleted);

  const overdue: TaskSummary[] = [];
  const due_today: TaskSummary[] = [];
  const no_due_date: TaskSummary[] = [];

  for (const task of open) {
    const formatted = formatTask(task);
    if (!task.due) {
      no_due_date.push(formatted);
    } else {
      const dueDate = task.due.date;
      if (dueDate < today) {
        overdue.push(formatted);
      } else if (dueDate === today) {
        due_today.push(formatted);
      }
    }
  }

  const byPriority = (a: TaskSummary, b: TaskSummary) => b.priority - a.priority;
  overdue.sort(byPriority);
  due_today.sort(byPriority);
  no_due_date.sort(byPriority);

  return {
    date: today,
    overdue,
    due_today,
    no_due_date,
    total_open: open.length,
  };
}
