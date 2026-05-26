import type { TaskSummary, ProjectSummary, DailySummary } from "../types.js";
interface RawTask {
    id: string;
    content: string;
    description: string;
    priority: number;
    due?: {
        date: string;
        string: string;
    };
    project_id?: string;
    labels: string[];
    checked: boolean;
    url: string;
}
interface RawProject {
    id: string;
    name: string;
    color: string;
    is_inbox_project: boolean;
    is_favorite: boolean;
}
export declare function formatTask(task: RawTask): TaskSummary;
export declare function formatProject(project: RawProject): ProjectSummary;
export declare function priorityLabel(p: number): string;
export declare function getTasks(params?: Record<string, string>): Promise<TaskSummary[]>;
export declare function createTask(body: Record<string, unknown>): Promise<TaskSummary>;
export declare function updateTask(id: string, body: Record<string, unknown>): Promise<void>;
export declare function completeTask(id: string): Promise<void>;
export declare function getProjects(): Promise<ProjectSummary[]>;
export declare function buildDailySummary(): Promise<DailySummary>;
export {};
//# sourceMappingURL=todoist.d.ts.map