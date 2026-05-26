import { z } from "zod";
import { getTasks, createTask, updateTask, completeTask, getProjects, priorityLabel, buildDailySummary } from "../services/todoist.js";
export function registerTaskTools(server) {
    server.registerTool("todoist_get_tasks", {
        title: "Get Tasks",
        description: `Fetch tasks from Todoist with optional filters.

Args:
  - project_id (string, optional): Filter by project ID
  - filter (string, optional): Todoist filter query, e.g. "today", "overdue", "p1", "#Work"
  - label (string, optional): Filter by label name
  - limit (number, optional): Max tasks to return (default: 50)

Returns: Array of tasks with id, content, priority, due date, project, labels, and URL.`,
        inputSchema: z.object({
            project_id: z.string().optional().describe("Filter by project ID"),
            filter: z.string().optional().describe('Todoist filter string e.g. "today", "overdue", "p1"'),
            label: z.string().optional().describe("Filter by label name"),
            limit: z.number().int().min(1).max(200).default(50).describe("Max tasks to return"),
        }).strict(),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async ({ project_id, filter, label, limit }) => {
        const params = {};
        if (project_id)
            params.project_id = project_id;
        if (filter)
            params.filter = filter;
        if (label)
            params.label = label;
        const tasks = await getTasks(Object.keys(params).length ? params : undefined);
        const sliced = tasks.slice(0, limit);
        return {
            content: [{ type: "text", text: JSON.stringify(sliced, null, 2) }],
            structuredContent: { tasks: sliced, total: sliced.length },
        };
    });
    server.registerTool("todoist_create_task", {
        title: "Create Task",
        description: `Create a new task in Todoist.

Args:
  - content (string, required): Task name/title
  - description (string, optional): Longer description or notes
  - project_id (string, optional): Project to add it to (defaults to Inbox)
  - due_string (string, optional): Natural language due date e.g. "tomorrow", "next Monday"
  - priority (number, optional): 1=normal, 2=medium, 3=high, 4=urgent (default: 1)
  - labels (string[], optional): Label names to apply

Returns: The created task object.`,
        inputSchema: z.object({
            content: z.string().min(1).max(500).describe("Task title/content"),
            description: z.string().max(1000).optional().describe("Optional longer notes"),
            project_id: z.string().optional().describe("Project ID (omit for Inbox)"),
            due_string: z.string().optional().describe('Natural language due date e.g. "tomorrow", "every Monday"'),
            priority: z.number().int().min(1).max(4).default(1).describe("1=normal 2=medium 3=high 4=urgent"),
            labels: z.array(z.string()).optional().describe("Label names to apply"),
        }).strict(),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    }, async ({ content, description, project_id, due_string, priority, labels }) => {
        const task = await createTask({
            content,
            ...(description ? { description } : {}),
            ...(project_id ? { project_id } : {}),
            ...(due_string ? { due_string } : {}),
            priority,
            ...(labels ? { labels } : {}),
        });
        return {
            content: [{ type: "text", text: `Created: "${task.content}" (ID: ${task.id})\nPriority: ${priorityLabel(task.priority)}\nDue: ${task.due ?? "none"}\nURL: ${task.url}` }],
            structuredContent: { task },
        };
    });
    server.registerTool("todoist_update_task", {
        title: "Update Task",
        description: `Update an existing task's content, priority, due date, or labels.

Args:
  - task_id (string, required): The task ID to update
  - content (string, optional): New task title
  - description (string, optional): New description
  - due_string (string, optional): New due date e.g. "tomorrow", or "no date" to clear
  - priority (number, optional): 1=normal 2=medium 3=high 4=urgent
  - labels (string[], optional): Replace all labels with these

Returns: Confirmation message.`,
        inputSchema: z.object({
            task_id: z.string().describe("Task ID to update"),
            content: z.string().min(1).max(500).optional().describe("New task title"),
            description: z.string().max(1000).optional().describe("New description"),
            due_string: z.string().optional().describe('New due date e.g. "tomorrow", or "no date" to clear'),
            priority: z.number().int().min(1).max(4).optional().describe("1=normal 2=medium 3=high 4=urgent"),
            labels: z.array(z.string()).optional().describe("Replace all labels with these"),
        }).strict(),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    }, async ({ task_id, content, description, due_string, priority, labels }) => {
        await updateTask(task_id, {
            ...(content ? { content } : {}),
            ...(description !== undefined ? { description } : {}),
            ...(due_string ? { due_string } : {}),
            ...(priority ? { priority } : {}),
            ...(labels ? { labels } : {}),
        });
        return {
            content: [{ type: "text", text: `Successfully updated task ${task_id}.` }],
            structuredContent: { task_id, updated: true },
        };
    });
    server.registerTool("todoist_complete_task", {
        title: "Complete Task",
        description: `Mark a task as completed.

Args:
  - task_id (string, required): The task ID to complete

Returns: Confirmation message.`,
        inputSchema: z.object({
            task_id: z.string().describe("Task ID to mark as complete"),
        }).strict(),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    }, async ({ task_id }) => {
        await completeTask(task_id);
        return {
            content: [{ type: "text", text: `Task ${task_id} marked as complete.` }],
            structuredContent: { task_id, completed: true },
        };
    });
    server.registerTool("todoist_get_projects", {
        title: "Get Projects",
        description: `List all projects in Todoist.

Returns: Array of projects with id, name, color, and whether it's the inbox or a favorite.`,
        inputSchema: z.object({}).strict(),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    }, async () => {
        const projects = await getProjects();
        return {
            content: [{ type: "text", text: JSON.stringify(projects, null, 2) }],
            structuredContent: { projects },
        };
    });
    server.registerTool("todoist_daily_summary", {
        title: "Daily Summary",
        description: `Get a structured daily overview of your tasks grouped into overdue, due today, and no due date. All groups sorted by priority. Ideal for morning planning.

Returns: Summary with date, counts, and grouped task lists.`,
        inputSchema: z.object({}).strict(),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async () => {
        const summary = await buildDailySummary();
        const lines = [
            `=== Daily Summary for ${summary.date} ===`,
            `Total open tasks: ${summary.total_open}`,
            "",
            `🔴 OVERDUE (${summary.overdue.length})`,
            ...summary.overdue.map(t => `  [${priorityLabel(t.priority)}] ${t.content} — due ${t.due}`),
            "",
            `📅 DUE TODAY (${summary.due_today.length})`,
            ...summary.due_today.map(t => `  [${priorityLabel(t.priority)}] ${t.content}`),
            "",
            `🗓 DUE TOMORROW (${summary.due_tomorrow.length})`,
            ...summary.due_tomorrow.map(t => `  [${priorityLabel(t.priority)}] ${t.content} — due ${t.due}`),
            "",
            `📋 NO DUE DATE (top 20 of ${summary.no_due_date.length})`,
            ...summary.no_due_date.slice(0, 20).map(t => `  [${priorityLabel(t.priority)}] ${t.content}`),
        ];
        return {
            content: [{ type: "text", text: lines.join("\n") }],
            structuredContent: summary,
        };
    });
}
//# sourceMappingURL=tasks.js.map