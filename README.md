# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

---

## Orchestrate Teams of Claude Code Sessions

> Coordinate multiple Claude Code instances working together as a team, with shared tasks, inter-agent messaging, and centralized management.

> **Warning:** Agent teams are experimental and disabled by default. Enable them by adding `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` to your `settings.json` or environment. Agent teams have known limitations around session resumption, task coordination, and shutdown behavior.

Agent teams let you coordinate multiple Claude Code instances working together. One session acts as the **team lead**, coordinating work, assigning tasks, and synthesizing results. Teammates work independently, each in its own context window, and communicate directly with each other.

Unlike subagents (which run within a single session and can only report back to the main agent), you can also interact with individual teammates directly without going through the lead.

> **Note:** Agent teams require Claude Code v2.1.32 or later. Check your version with `claude --version`.

---

### When to Use Agent Teams

Agent teams are most effective for tasks where parallel exploration adds real value. The strongest use cases are:

- **Research and review** — multiple teammates investigate different aspects simultaneously, then share and challenge each other's findings
- **New modules or features** — teammates each own a separate piece without stepping on each other
- **Debugging with competing hypotheses** — teammates test different theories in parallel and converge faster
- **Cross-layer coordination** — changes spanning frontend, backend, and tests, each owned by a different teammate

Agent teams add coordination overhead and use significantly more tokens than a single session. For sequential tasks, same-file edits, or work with many dependencies, a single session or subagents are more effective.

#### Subagents vs Agent Teams

| | Subagents | Agent Teams |
|---|---|---|
| **Context** | Own context window; results return to caller | Own context window; fully independent |
| **Communication** | Report results back to the main agent only | Teammates message each other directly |
| **Coordination** | Main agent manages all work | Shared task list with self-coordination |
| **Best for** | Focused tasks where only the result matters | Complex work requiring discussion and collaboration |
| **Token cost** | Lower: results summarized back to main context | Higher: each teammate is a separate Claude instance |

---

### Enable Agent Teams

Agent teams are disabled by default. Enable them in `settings.json`:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

---

### Start Your First Agent Team

Tell Claude to create an agent team and describe the task and team structure in natural language:

```
I'm designing a CLI tool that helps developers track TODO comments across
their codebase. Create an agent team to explore this from different angles: one
teammate on UX, one on technical architecture, one playing devil's advocate.
```

Claude creates a team with a shared task list, spawns teammates, has them explore the problem, synthesizes findings, and cleans up the team when finished.

---

### Control Your Agent Team

#### Display Modes

- **In-process** — all teammates run inside your main terminal. Use `Shift+Down` to cycle through teammates.
- **Split panes** — each teammate gets its own pane (requires tmux or iTerm2).

Override in `settings.json`:
```json
{
  "teammateMode": "in-process"
}
```

Or per session:
```bash
claude --teammate-mode in-process
```

#### Specify Teammates and Models

```
Create a team with 4 teammates to refactor these modules in parallel.
Use Sonnet for each teammate.
```

#### Require Plan Approval

```
Spawn an architect teammate to refactor the authentication module.
Require plan approval before they make any changes.
```

#### Talk to Teammates Directly

- **In-process mode**: `Shift+Down` to cycle teammates, type to message them, `Ctrl+T` to toggle task list
- **Split-pane mode**: click into any pane to interact directly

#### Shut Down & Clean Up

```
Ask the researcher teammate to shut down
```

```
Clean up the team
```

> **Warning:** Always use the lead to clean up. Teammates should not run cleanup as it may leave resources in an inconsistent state.

---

### Architecture

| Component | Role |
|---|---|
| **Team lead** | The main Claude Code session that creates the team and coordinates work |
| **Teammates** | Separate Claude Code instances that work on assigned tasks |
| **Task list** | Shared list of work items that teammates claim and complete |
| **Mailbox** | Messaging system for communication between agents |

Teams and tasks are stored locally:
- **Team config**: `~/.claude/teams/{team-name}/config.json`
- **Task list**: `~/.claude/tasks/{team-name}/`

---

### Best Practices

- **Give teammates enough context** — teammates don't inherit the lead's conversation history; include task-specific details in spawn prompts
- **Start with 3–5 teammates** — balances parallel work with manageable coordination
- **Keep tasks appropriately sized** — self-contained units producing a clear deliverable (a function, a test file, a review)
- **Avoid file conflicts** — ensure each teammate owns a different set of files
- **Monitor and steer** — check in on progress and redirect approaches that aren't working
- **Start with research and review** — if new to agent teams, start with tasks that don't require writing code

---

### Use Case Examples

#### Parallel Code Review
```
Create an agent team to review PR #142. Spawn three reviewers:
- One focused on security implications
- One checking performance impact
- One validating test coverage
Have them each review and report findings.
```

#### Competing Hypotheses Debugging
```
Users report the app exits after one message instead of staying connected.
Spawn 5 agent teammates to investigate different hypotheses. Have them talk to
each other to try to disprove each other's theories, like a scientific
debate. Update the findings doc with whatever consensus emerges.
```

---

### Limitations

- **No session resumption** with in-process teammates (`/resume` and `/rewind` don't restore teammates)
- **Task status can lag** — teammates sometimes fail to mark tasks completed; update status manually if stuck
- **One team per session** — clean up current team before starting a new one
- **No nested teams** — teammates cannot spawn their own teams
- **Split panes require tmux or iTerm2** — not supported in VS Code terminal, Windows Terminal, or Ghostty

---

### Hooks

- **`TeammateIdle`** — runs when a teammate is about to go idle; exit with code `2` to keep them working
- **`TaskCompleted`** — runs when a task is being marked complete; exit with code `2` to prevent completion

---

*Source: [Claude Code Docs — Agent Teams](https://code.claude.com/docs/en/agent-teams)*

