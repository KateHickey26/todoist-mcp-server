export interface TaskSummary {
  id: string;
  content: string;
  description: string;
  priority: number;
  due?: string;
  project_id?: string;
  labels: string[];
  is_completed: boolean;
  url: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  color: string;
  is_inbox_project: boolean;
  is_favorite: boolean;
}

export interface DailySummary {
  date: string;
  overdue: TaskSummary[];
  due_today: TaskSummary[];
  no_due_date: TaskSummary[];
  total_open: number;
}

export interface PrioritizedTask extends TaskSummary {
  ai_priority_score: number;
  ai_reason: string;
}
