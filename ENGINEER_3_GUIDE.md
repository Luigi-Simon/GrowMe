# Engineer 3 — Graph: Simple Guide

> This is the short checklist. Use `Graph.md` as the authoritative, detailed
> implementation plan when writing or coordinating code.

## Your role

You build the frontend graph that shows GrowMe's different business timelines.

Your main goal is to make the multiverse easy to understand:

- Each round is a node.
- Each timeline is a horizontal row.
- Branches connect with a purple animated line.
- Node colors show business health: green, amber, or red.
- Clicking a node selects that round and timeline.

You work mainly inside the `web/` folder. Do not change the backend in `api/` unless
you first coordinate with the backend engineers.

## What to install

Install these programs on your computer:

1. **Git** — <https://git-scm.com/downloads>
2. **Node.js 20 or newer** — <https://nodejs.org>
3. **Python 3.12 or newer** — <https://www.python.org/downloads/>
4. **uv** — install it with `pip install uv`
5. **An AI coding tool** — Codex or Claude Code

Check the installations:

```powershell
git --version
node --version
python --version
python -m uv --version
```

> On Windows, if PowerShell blocks `npm`, use `npm.cmd` in the commands below.

## First-time project setup

### 1. Get access to GitHub

- Ask Luigi to add your GitHub account as a collaborator.
- Accept the invitation from GitHub.
- Clone the repository if you have not already done so.

```powershell
git clone https://github.com/Luigi-Simon/GrowMe.git
cd GrowMe
```

### 2. Install the frontend packages

The Next.js project already exists. Do **not** run `create-next-app` again.

```powershell
cd web
npm.cmd install
```

### 3. Create your local frontend settings

From the project root:

```powershell
Copy-Item web/.env.local.example web/.env.local
```

Make sure `web/.env.local` contains:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Never commit `.env.local` or API keys.

### 4. Check that the frontend works

```powershell
cd web
npm.cmd run build
npm.cmd run dev
```

Open <http://localhost:3000>.

### 5. Create your own Git branch

```powershell
git switch main
git pull
git switch -c engineer-3-graph
```

Do not work directly on `main`.

## Read these files before coding

Read them in this order:

1. `AGENTS.md` — project rules and product idea
2. `web/AGENTS.md` — frontend rules
3. `WhatYouDo.md` — your Engineer 3 role
4. `docs/superpowers/plans/2026-07-07-growme-implementation.md`

In the implementation plan, search for:

- **Task 12: Multiverse graph page** — your main task
- **Task 15: Timeline comparison charts** — do this only after Task 12 works

Task 10, the frontend scaffold, is already complete.

## Your tasks

### Task 12 — Build the multiverse graph

Create:

- `web/lib/api.ts` — backend requests and SSE streaming
- `web/lib/layout.ts` — converts timelines into graph nodes and edges
- `web/components/MultiverseGraph.tsx` — displays the React Flow graph
- `web/components/SidePanel.tsx` — temporary placeholder for Engineer 4
- `web/app/sim/[id]/page.tsx` — simulation page containing the graph

Important rules:

- Node ID: `` `${timelineId}:${round_number}` ``
- Horizontal position (`x`) = round number
- Vertical position (`y`) = timeline row
- Fork lines are purple and animated
- Dead or unhealthy branches are red
- All network requests belong in `web/lib/api.ts`
- Re-fetch the tree after changes; do not invent simulation state in the frontend
- Test the page at **1280 × 800**, the projector size

When Task 12 works:

```powershell
cd web
npm.cmd run build
```

Commit it separately:

```powershell
git add web/lib web/components web/app/sim
git commit -m "feat: multiverse graph rendering with KPI-colored nodes"
```

### Task 15 — Add timeline comparison charts

Only start this after the graph is stable.

Create:

- `web/components/CompareStrip.tsx`

Update:

- `web/app/sim/[id]/page.tsx`

The chart should compare these KPIs across all timelines:

- `cash`
- `revenue`
- `market_share`
- `sentiment`

Task 15 is optional if the team is running out of time. A reliable graph is more
important than the comparison chart.

## Working with Engineer 4

Engineer 4 builds the side panel, round controls, and Interrogation Room.

Coordinate before changing:

- The `SidePanel` props
- The selected-node format
- Functions exported by `web/lib/api.ts`
- `web/app/sim/[id]/page.tsx`

## Can AI agents run the work concurrently?

Yes, but only independent parts should run at the same time.

There is currently **no dedicated Engineer 3 AI agent** stored in the repository.
The existing `AGENTS.md` files provide shared instructions to any AI coding agent.

A safe temporary AI-agent split is:

1. **API agent:** implement and review `web/lib/api.ts`.
2. **Layout agent:** implement and test the pure logic in `web/lib/layout.ts`.
3. **Main agent:** review both results, integrate them, and build the graph component
   and simulation page.

Do not run Task 12 and Task 15 concurrently because both change the simulation page.
Do not let multiple agents edit the same file at the same time.

## You are done when

- The production frontend build passes.
- Two timelines appear in separate rows.
- Their rounds line up in columns.
- Normal edges connect rounds in the same timeline.
- A purple animated edge shows where the branch started.
- Node colors reflect KPI health.
- Clicking a node selects the correct timeline and round.
- The graph works at 1280 × 800.
- Engineer 4 can use your API functions and selected-node callback.

## Quick daily checklist

- [ ] Pull the newest `main` before starting work.
- [ ] Work on your own branch.
- [ ] Read the exact task in the implementation plan.
- [ ] Coordinate before editing a shared file.
- [ ] Run `npm.cmd run build`.
- [ ] Click through the affected flow in the browser.
- [ ] Commit one focused task at a time.
- [ ] Never commit secrets or `.env.local`.
