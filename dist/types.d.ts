export interface TaskSummary {
    [key: string]: unknown;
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
    [key: string]: unknown;
    id: string;
    name: string;
    color: string;
    is_inbox_project: boolean;
    is_favorite: boolean;
}
export interface DailySummary {
    [key: string]: unknown;
    date: string;
    overdue: TaskSummary[];
    due_today: TaskSummary[];
    due_tomorrow: TaskSummary[];
    no_due_date: TaskSummary[];
    total_open: number;
}
//# sourceMappingURL=types.d.ts.map