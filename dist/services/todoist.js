const BASE_URL = "https://api.todoist.com/api/v1";
function getToken() {
    const token = process.env.TODOIST_API_TOKEN;
    if (!token)
        throw new Error("TODOIST_API_TOKEN environment variable is not set.");
    return token;
}
async function api(path, options = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            "Authorization": `Bearer ${getToken()}`,
            "Content-Type": "application/json",
            ...options.headers,
        },
    });
    if (!res.ok)
        throw new Error(`Todoist API error: ${res.status} ${await res.text()}`);
    return res.json();
}
export function formatTask(task) {
    return {
        id: task.id,
        content: task.content,
        description: task.description ?? "",
        priority: task.priority,
        due: task.due?.date,
        project_id: task.project_id,
        labels: task.labels ?? [],
        is_completed: task.checked,
        url: `https://app.todoist.com/app/task/${task.id}`,
    };
}
export function formatProject(project) {
    return {
        id: project.id,
        name: project.name,
        color: project.color,
        is_inbox_project: project.is_inbox_project ?? false,
        is_favorite: project.is_favorite ?? false,
    };
}
export function priorityLabel(p) {
    const labels = { 4: "P1 (urgent)", 3: "P2 (high)", 2: "P3 (medium)", 1: "P4 (normal)" };
    return labels[p] ?? "P4 (normal)";
}
export async function getTasks(params) {
    const all = [];
    let cursor;
    do {
        const query = new URLSearchParams(params ?? {});
        query.set("limit", "200");
        if (cursor)
            query.set("cursor", cursor);
        const data = await api(`/tasks?${query.toString()}`);
        all.push(...(data.results ?? []));
        cursor = data.next_cursor;
    } while (cursor);
    return all.map(formatTask);
}
export async function createTask(body) {
    const task = await api("/tasks", { method: "POST", body: JSON.stringify(body) });
    return formatTask(task);
}
export async function updateTask(id, body) {
    await api(`/tasks/${id}`, { method: "POST", body: JSON.stringify(body) });
}
export async function completeTask(id) {
    await api(`/tasks/${id}/close`, { method: "POST" });
}
export async function getProjects() {
    const all = [];
    let cursor;
    do {
        const query = new URLSearchParams();
        query.set("limit", "200");
        if (cursor)
            query.set("cursor", cursor);
        const data = await api(`/projects?${query.toString()}`);
        all.push(...(data.results ?? []));
        cursor = data.next_cursor;
    } while (cursor);
    return all.map(formatProject);
}
export async function buildDailySummary() {
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    const all = await getTasks();
    const open = all.filter(t => !t.is_completed);
    const overdue = [];
    const due_today = [];
    const due_tomorrow = [];
    const no_due_date = [];
    for (const task of open) {
        if (!task.due) {
            no_due_date.push(task);
        }
        else {
            const dueDate = task.due.split("T")[0];
            if (dueDate < today)
                overdue.push(task);
            else if (dueDate === today)
                due_today.push(task);
            else if (dueDate === tomorrow)
                due_tomorrow.push(task);
        }
    }
    const byPriority = (a, b) => b.priority - a.priority;
    overdue.sort(byPriority);
    due_today.sort(byPriority);
    due_tomorrow.sort(byPriority);
    no_due_date.sort(byPriority);
    return { date: today, overdue, due_today, due_tomorrow, no_due_date, total_open: open.length };
}
//# sourceMappingURL=todoist.js.map