# Todoist MCP Server

A Model Context Protocol (MCP) server that connects Claude Desktop to your Todoist account.

## Tools

| Tool | Description |
|------|-------------|
| `todoist_get_tasks` | Fetch tasks with optional filters (project, filter string, label) |
| `todoist_create_task` | Create a task with content, due date, priority, and labels |
| `todoist_update_task` | Update a task's content, due date, priority, or labels |
| `todoist_complete_task` | Mark a task as complete |
| `todoist_get_projects` | List all projects |
| `todoist_daily_summary` | Get today's overdue + due today + no-due-date tasks grouped by priority |

## Setup

### 1. Get your Todoist API token

Go to **Todoist Settings → Integrations → Developer** and copy your API token.

### 2. Install and build

```bash
npm install
npm run build
```

### 3. Configure Claude Desktop

Open your Claude Desktop config file:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add this to the `mcpServers` object:

```json
{
  "mcpServers": {
    "todoist": {
      "command": "node",
      "args": ["/absolute/path/to/todoist-mcp-server/dist/index.js"],
      "env": {
        "TODOIST_API_TOKEN": "your_api_token_here"
      }
    }
  }
}
```

### 4. Restart Claude Desktop

Quit and relaunch Claude Desktop. You should see the Todoist tools available.

## Example prompts

- "What's on my plate today?"
- "Create a task to review the Q1 report due next Monday with high priority"
- "Show me all my overdue tasks"
- "Mark task 12345 as complete"
- "Move all my P1 tasks to tomorrow"
- "Give me a daily summary"

## Testing with MCP Inspector

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

Set `TODOIST_API_TOKEN` in the inspector's environment variables panel.
