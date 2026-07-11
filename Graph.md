# Graph — Engineer 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> `superpowers:subagent-driven-development` or `superpowers:executing-plans` to
> implement this plan task by task. Do not let two workers edit the same file.

**Goal:** Build the multiverse graph, frontend API boundary, and simulation-page
integration without overlapping files owned by Engineers 1, 2, or 4.

**Architecture:** The backend owns all simulation truth. Engineer 3 builds a typed
frontend adapter (`lib/api.ts`), a pure tree-to-graph transformation
(`lib/layout.ts`), a render-only React Flow component, and the simulation page that
owns fetched tree and selection state. Engineer 4 supplies feature components; only
Engineer 3 wires those components into the simulation page.

**Tech Stack:** Next.js 16.2, React 19, TypeScript 5, Tailwind 4,
`@xyflow/react` 12.11, Recharts 3.9.

**Document status:** This is the authoritative implementation plan for Engineer 3.
It refines the one-shot team plan where file ownership or runtime behavior was
ambiguous. Root `AGENTS.md` and `web/AGENTS.md` still override this document for
project-wide rules.

## What Engineer 3 Needs

### Required software

Install these before hack-day implementation:

| Software | Minimum | Why |
|---|---:|---|
| Git | Current stable | Branching, commits, and GitHub collaboration |
| Node.js | 20 or newer | Next.js frontend runtime |
| npm | Included with Node | Frontend dependency and build commands |
| Python | 3.12 or newer | Whole-project verification and backend smoke tests |
| uv | Current | Runs the backend's locked Python environment |
| Codex or Claude Code | Current | Optional AI implementation assistance |
| Chrome or Edge | Current | UI testing and 1280 by 800 responsive checks |

Download locations:

- Git: <https://git-scm.com/downloads>
- Node.js LTS: <https://nodejs.org>
- Python: <https://www.python.org/downloads/>
- uv: install with `pip install uv`

Verify the tools:

```powershell
git --version
node --version
npm.cmd --version
python --version
python -m uv --version
```

On this Windows machine, use `npm.cmd` when PowerShell blocks the `npm.ps1`
wrapper. Do not lower the system execution policy for this project.

### Required access and accounts

- GitHub collaborator access to `Luigi-Simon/GrowMe`.
- Access to the team's shared password/secret document.
- No Supabase, Railway, Langfuse, or AWS account is required for Engineer 3.
- Create a Vercel account only after the live product passes Checkpoint C.
- Sign into Vercel with the GitHub account that can read the repository.

### Local configuration

Clone and install the repository:

```powershell
git clone https://github.com/Luigi-Simon/GrowMe.git
cd GrowMe
cd web
npm.cmd install
cd ..
```

Create the local frontend environment file:

```powershell
Copy-Item web/.env.local.example web/.env.local
```

Use these values during local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
OPENAI_API_KEY=<team OpenAI key>
```

Never commit `web/.env.local` or paste secrets into source files, issues, commits,
screenshots, or chat messages.

### Already installed in the repository

Do not rerun `create-next-app`. The repository already contains Next.js, React,
Tailwind, React Flow, Recharts, the AI SDK packages, TypeScript, ESLint, and their
lockfile. Do not add a component library or state-management library.

### Required reading

Read these in order before editing code:

1. `AGENTS.md`
2. `web/AGENTS.md`
3. `WhatYouDo.md` — Engineer 3 and Engineer 4 sections
4. This `Graph.md`
5. The relevant installed Next.js guide under `web/node_modules/next/dist/docs/`
6. React Flow quick start: <https://reactflow.dev/learn>

## Global Constraints

- Work only in `web/`; do not edit `api/`.
- Simulation state comes from `GET /simulations/{id}/tree`; re-fetch after mutations.
- KPI keys remain exactly `cash`, `revenue`, `market_share`, and `sentiment`.
- Agent roles remain exactly `customer`, `competitor`, and `market`.
- Node IDs remain exactly `` `${timelineId}:${round_number}` ``.
- Graph x-position is round number; y-position is timeline row.
- Fork edges are purple, animated, and labeled with the child timeline label.
- No direct `fetch` calls outside `web/lib/api.ts`.
- No duplicate API/domain types outside `web/lib/types.ts`.
- Trust installed Next.js 16 documentation over old plan snippets.
- Verify the UI at 1280 by 800 pixels.
- Do not add dependencies unless the team agrees who will own `package.json` and
  `package-lock.json`. The required graph and chart packages are already installed.

---

## Ownership Contract

### Engineer 3 exclusively edits

- `web/lib/types.ts`
- `web/lib/api.ts`
- `web/lib/layout.ts`
- `web/components/MultiverseGraph.tsx`
- `web/app/sim/[id]/page.tsx`
- Optional Engineer 3-only test or fixture files

### Engineer 4 exclusively edits

- `web/app/page.tsx`
- `web/app/api/chat/route.ts`
- `web/components/SidePanel.tsx`
- `web/components/InterrogationPanel.tsx`
- `web/components/CompareStrip.tsx`

### Integration rule

Engineer 4 never edits `web/app/sim/[id]/page.tsx`. Engineer 3 integrates
`SidePanel` and `CompareStrip` after Engineer 4 merges them. Engineer 3 never creates
temporary files with those component names; use an inline placeholder in the
simulation page until the real components land.

The original documents disagree about Task 15. For conflict avoidance, the explicit
team ownership table wins: Engineer 4 implements `CompareStrip.tsx`; Engineer 3
integrates it into the page and verifies graph/chart layout together.

---

### Task 0: Preflight and Branch Safety

**Files:** No implementation files change in this task.

The repository currently contains only the frontend scaffold, shared types, and the
backend `/health` route. Live simulation, round, and fork endpoints are not available
until Engineer 2 merges backend Task 8.

- [ ] **Step 1: Protect any existing local work**

Run from the project root:

```powershell
git status --short
```

Commit or intentionally preserve existing untracked documentation before changing
branches. Do not delete or overwrite another engineer's local files.

- [ ] **Step 2: Update from the shared branch**

Use the branch name the team actually shares (`main` in the current checkout):

```powershell
git switch main
git pull --ff-only
git switch -c task-12-contracts
```

- [ ] **Step 3: Verify the frontend baseline**

```powershell
cd web
npm.cmd install
npm.cmd run lint
npm.cmd run build
```

Expected: dependencies install and both checks exit successfully. If PowerShell
blocks `npm.ps1`, continue using `npm.cmd`; do not weaken the machine execution
policy just for this project.

- [ ] **Step 4: Announce file ownership in the team chat**

Send this exact ownership summary before parallel work begins:

```text
Engineer 3 owns web/lib/types.ts, web/lib/api.ts, web/lib/layout.ts,
web/components/MultiverseGraph.tsx, and web/app/sim/[id]/page.tsx.
Engineer 4 owns SidePanel.tsx, InterrogationPanel.tsx, CompareStrip.tsx,
the setup page, and its chat route. Engineer 3 will wire Engineer 4's
components into the sim page after they merge. Please request contract
changes instead of editing the other owner's files.
```

---

### Task 1: Freeze the Frontend Contract With Engineers 2 and 4

**Files:**

- Modify: `web/lib/types.ts`

**Consumes:** Planned backend tree and SSE formats.

**Produces:** The only shared TypeScript definitions used by both frontend engineers.

- [ ] **Step 1: Ask Engineer 2 for one real or fixture response for each endpoint**

Confirm these exact routes and bodies before coding:

```text
GET  /simulations/{simulationId}/tree
POST /timelines/{timelineId}/rounds  { "decision": string } -> SSE
POST /timelines/{timelineId}/fork    { "round_number": number, "label": string }
POST /interrogations                 { "timeline_id": string, "round_number": number, "agent_id": string }
POST /interrogations/{sessionId}/messages { "content": string } -> SSE
```

- [ ] **Step 2: Confirm tree semantics**

Ask Engineer 2 to confirm that a child timeline contains only its own divergent
round rows, not copied parent rows. Confirm that its first stored round is normally
`forked_at_round + 1`.

- [ ] **Step 3: Agree on the selection contract with Engineer 4**

Use `roundNumber: null` to mean “this timeline is selected but has no selected
stored round.” This allows the first decision to run. Branching is disabled until a
real round number is selected.

```typescript
export type TimelineSelection = {
  timelineId: string;
  roundNumber: number | null;
};
```

- [ ] **Step 4: Replace untyped stream events with shared unions**

Add these definitions to `web/lib/types.ts`:

```typescript
export type RoundEvent =
  | { type: "agent_action"; action: { agent_id: string; action: string; reasoning?: string } }
  | { type: "kpis"; kpis: KPIs }
  | { type: "round_done"; round_number: number; kpis: KPIs; summary: string };

export type InterrogationEvent =
  | { type: "chunk"; text: string }
  | { type: "done" };
```

Keep the existing `KPIs`, `Agent`, `Round`, `Timeline`, and `Tree` shapes unless the
real backend fixture proves they differ. If they differ, Engineer 2 changes the
backend contract or Engineer 3 changes `types.ts` in the same coordinated merge.

- [ ] **Step 5: Verify and commit the contract**

Run from `web/`:

```powershell
npm.cmd run lint
npm.cmd run build
```

Expected: both commands exit successfully.

Commit only the contract:

```powershell
git add web/lib/types.ts
git commit -m "feat: define graph selection and stream contracts"
```

Merge this small contract branch first. Tell Engineer 4 to pull before implementing
`SidePanel` or `InterrogationPanel`.

---

### Task 2: Build the Frontend API Adapter

**Files:**

- Create: `web/lib/api.ts`

**Consumes:** `API`, `Tree`, `RoundEvent`, and `InterrogationEvent` from
`web/lib/types.ts`.

**Produces:**

```typescript
getTree(simulationId: string): Promise<Tree>
runRound(timelineId: string, decision: string, onEvent: (event: RoundEvent) => void): Promise<void>
forkTimeline(timelineId: string, roundNumber: number, label: string): Promise<{ timeline_id: string }>
startInterrogation(timelineId: string, roundNumber: number, agentId: string): Promise<{ session_id: string; opening: string }>
sendInterrogation(sessionId: string, content: string, onEvent: (event: InterrogationEvent) => void): Promise<void>
```

- [ ] **Step 1: Implement one private SSE reader**

It must:

- Reject responses with a non-2xx status.
- Reject a missing response body.
- Decode streaming chunks with `TextDecoder`.
- Normalize CRLF to LF.
- Preserve incomplete events between chunks.
- Parse every `data:` event in an SSE block.
- Ignore blank lines and optional SSE fields such as `event:`.
- Parse a final buffered event if the connection closes without a trailing blank line.
- Throw a useful error when a `data:` payload is invalid JSON.

- [ ] **Step 2: Implement the five exported API functions**

Encode path segments with `encodeURIComponent`, send JSON content headers on POSTs,
and use the shared SSE reader for both streaming endpoints. Do not use `any`.

- [ ] **Step 3: Verify against Engineer 2’s route tests or live server**

At minimum verify:

- `getTree` parses the agreed fixture.
- A round stream emits `agent_action` followed by `round_done`.
- A fork returns a new `timeline_id`.
- HTTP 4xx/5xx responses surface as errors instead of being treated as valid JSON.

- [ ] **Step 4: Run frontend checks**

```powershell
cd web
npm.cmd run lint
npm.cmd run build
```

- [ ] **Step 5: Commit and merge early to unblock Engineer 4**

```powershell
git add web/lib/api.ts
git commit -m "feat: add typed simulation and SSE API client"
```

Tell Engineer 4 the exports are ready. Engineer 4 may now consume them but must not
edit `lib/api.ts`; requested changes go back through Engineer 3.

---

### Task 3: Implement the Pure Graph Layout

**Files:**

- Create: `web/lib/layout.ts`

**Consumes:** `Tree` from `web/lib/types.ts`; `Node` and `Edge` types from React Flow.

**Produces:**

```typescript
kpiColor(sentiment: number, cash: number): string
treeToFlow(tree: Tree): { nodes: Node[]; edges: Edge[] }
```

- [ ] **Step 1: Implement KPI color rules**

Use these exact thresholds:

```text
cash <= 0       -> red (#dc2626)
sentiment >= 60 -> green (#16a34a)
sentiment >= 40 -> amber (#d97706)
otherwise       -> red (#dc2626)
```

- [ ] **Step 2: Build nodes deterministically**

For each timeline row and each round sorted by `round_number`:

- ID is `` `${timeline.id}:${round.round_number}` ``.
- x is `round_number * 240`.
- y is `timelineRow * 150`.
- Data contains `timelineId`, `roundNumber`, `summary`, and `kpis`.
- Label shows the round number and a short decision.
- Border uses `kpiColor`.

- [ ] **Step 3: Build sequential edges safely**

Connect only rounds that both exist in the same timeline and are consecutive. Do
not infer or draw parent history inside a child timeline.

- [ ] **Step 4: Build fork edges defensively**

For each child timeline:

- Find the source node at `parent_timeline_id:forked_at_round`.
- Find the earliest child round greater than `forked_at_round`.
- Add the fork edge only if both source and target nodes exist.
- Make it animated, purple (`#7c3aed`), and label it with the child timeline label.

This corrects the one-shot plan, which blindly targets `rounds[0]` and can create a
dangling edge when data is incomplete or unexpectedly ordered.

- [ ] **Step 5: Verify with three fixtures**

Inspect the returned node and edge arrays for:

1. One timeline with rounds 1 and 2.
2. A child forked at parent round 1 whose first round is 2.
3. An empty child timeline, which must not create a dangling fork edge.

- [ ] **Step 6: Run checks and commit**

```powershell
cd web
npm.cmd run lint
npm.cmd run build
git add web/lib/layout.ts
git commit -m "feat: map simulation trees to multiverse graph layout"
```

Tasks 2 and 3 may be implemented concurrently only after Task 1 is merged because
they edit different files and share a frozen type contract.

---

### Task 4: Build the Render-Only Multiverse Graph

**Files:**

- Create: `web/components/MultiverseGraph.tsx`

**Consumes:** `Tree`, `TimelineSelection`, and `treeToFlow`.

**Produces:**

```typescript
type MultiverseGraphProps = {
  tree: Tree;
  selected: TimelineSelection | null;
  onSelect: (selection: TimelineSelection) => void;
};
```

- [ ] **Step 1: Render React Flow in a full-size container**

Include `Background`, `Controls`, and the React Flow stylesheet. Compute nodes and
edges from `treeToFlow(tree)`; never mutate the tree.

- [ ] **Step 2: Forward node clicks from node data**

Call `onSelect({ timelineId, roundNumber })` using node data. Never parse semantic
values back out of the node ID.

- [ ] **Step 3: Make updates visible during the demo**

When the set of node IDs changes after a tree refresh, fit the viewport again so a
new round or branch cannot appear off-screen. Preserve ordinary pan/zoom while the
node set is unchanged.

- [ ] **Step 4: Show selection clearly**

Add a selected style to the matching node without changing KPI border meaning. For
example, use a subtle shadow or thicker outline while leaving KPI color visible.

- [ ] **Step 5: Verify with a local fixture**

Confirm that clicking parent and child nodes emits the exact `TimelineSelection`,
controls work, and the purple fork edge is visible.

- [ ] **Step 6: Run checks and commit**

```powershell
cd web
npm.cmd run lint
npm.cmd run build
git add web/components/MultiverseGraph.tsx
git commit -m "feat: render selectable multiverse graph"
```

---

### Task 5: Build the Simulation Page Without Taking Engineer 4’s Files

**Files:**

- Create: `web/app/sim/[id]/page.tsx`

**Consumes:** `getTree`, `Tree`, `TimelineSelection`, and `MultiverseGraph`.

- [ ] **Step 1: Follow the installed Next.js 16 route API**

Use the installed documentation for async `params`. Do not copy an older Next.js
page signature from memory.

- [ ] **Step 2: Own only page-level state**

The page owns:

```typescript
tree: Tree | null
selected: TimelineSelection | null
loading: boolean
error: string | null
```

`refresh()` fetches the entire tree and replaces page state. It does not locally
append rounds or timelines.

- [ ] **Step 3: Choose a valid initial timeline**

Read `?tl=`. After the tree loads:

- Use it if that timeline exists.
- Otherwise use the first timeline.
- Set `roundNumber: null` until the user clicks a stored round.

Do not use fake round `0`.

- [ ] **Step 4: Handle all page states**

Render:

- Loading state while the first tree request runs.
- Error message plus Retry button when it fails.
- Empty graph message when no timeline has rounds.
- Graph when at least one round exists.

Keep an inline right-side placeholder on the page at this stage. Do not create
`SidePanel.tsx`; that file belongs to Engineer 4. The inline placeholder should
state which timeline is selected and that the decision controls are arriving from
Engineer 4.

- [ ] **Step 5: Verify the empty and populated URLs**

With a backend or agreed fixture, verify:

- A new simulation selects its root timeline with `roundNumber: null`.
- A populated simulation renders its graph.
- An invalid `?tl=` falls back safely.
- A failed API request shows Retry rather than an endless loading screen.

- [ ] **Step 6: Run checks and commit**

```powershell
cd web
npm.cmd run lint
npm.cmd run build
git add web/app/sim/[id]/page.tsx
git commit -m "feat: add resilient simulation graph page"
```

---

### Task 6: Integrate Engineer 4’s Side Panel

**Files:**

- Modify: `web/app/sim/[id]/page.tsx`
- Do not modify: `web/components/SidePanel.tsx`

**Precondition:** Engineer 4 has merged `SidePanel.tsx` and pulled the shared
`TimelineSelection` and API contracts.

- [ ] **Step 1: Review the component contract before importing it**

The expected props are:

```typescript
type SidePanelProps = {
  tree: Tree;
  selected: TimelineSelection | null;
  refresh: () => Promise<void>;
};
```

If Engineer 4 needs a different prop, agree first and let the owner of each file make
their own side of the change.

- [ ] **Step 2: Replace only the inline placeholder**

Import `SidePanel` and pass `tree`, `selected`, and `refresh`. Do not alter the
component internally.

- [ ] **Step 3: Verify the first-round flow**

With `roundNumber: null`, the panel must still allow “Run round” on the selected
timeline. It must hide round details, Branch, and Interrogate until a real node is
selected.

- [ ] **Step 4: Verify the full graph loop**

Run this exact sequence:

1. Open a new simulation.
2. Run the first round without clicking a graph node.
3. Confirm the tree refreshes and round 1 appears.
4. Click round 1 and run round 2.
5. Click round 1 and branch with a different decision.
6. Confirm the new branch round appears with a purple animated fork edge.
7. Refresh the browser and confirm the same graph returns from backend state.

- [ ] **Step 5: Commit only Engineer 3’s integration file**

```powershell
git add web/app/sim/[id]/page.tsx
git commit -m "feat: integrate round controls with multiverse page"
```

---

### Task 7: Integrate the Comparison Strip Without Owning It

**Files:**

- Modify: `web/app/sim/[id]/page.tsx`
- Do not modify: `web/components/CompareStrip.tsx`

**Precondition:** The minimum demo loop in Task 6 works and Engineer 4 has merged
`CompareStrip.tsx`.

- [ ] **Step 1: Confirm the component takes only `tree: Tree`**

Engineer 4 owns chart transformation and controls. Engineer 3 owns where it sits in
the page.

- [ ] **Step 2: Integrate below the graph**

Use a flex column in the left content region. The graph gets remaining height; the
comparison strip sits below it. Do not render the strip for an entirely empty tree.

- [ ] **Step 3: Verify at projector resolution**

At 1280 by 800 confirm:

- Side panel remains usable.
- Graph nodes are not covered.
- Opening the chart does not collapse the graph to zero height.
- Closing the chart restores graph space.
- All four KPI selectors work across at least two timelines.

- [ ] **Step 4: Commit the integration only**

```powershell
git add web/app/sim/[id]/page.tsx
git commit -m "feat: integrate timeline comparison with graph page"
```

Cut this task if the minimum demo loop is not stable.

---

### Task 8: Harden Engineer 3’s Surface

**Files:**

- Modify only Engineer 3-owned files listed in the ownership contract.

- [ ] **Step 1: Verify production build and lint**

```powershell
cd web
npm.cmd run lint
npm.cmd run build
```

- [ ] **Step 2: Run the end-to-end acceptance flow**

Against the real backend:

1. Create a simulation through Engineer 4’s setup page.
2. Run two rounds on main.
3. Branch from round 1.
4. Run one round on the child.
5. Select every node and confirm timeline/round details match.
6. Refresh and confirm persistence.
7. Trigger a temporary backend error and confirm Retry/error UI.

- [ ] **Step 3: Check visual acceptance criteria**

- Timeline rows are distinct.
- Same round numbers align vertically.
- Sequential edges do not cross unrelated rows.
- Fork edge starts at the correct parent round.
- Fork edge is purple, animated, and labeled.
- KPI border colors match thresholds.
- Selected node remains visibly selected.
- Newly added nodes are brought into view.
- Empty and loading states are readable.
- Layout is usable at 1280 by 800.

- [ ] **Step 4: Check ownership before the final commit**

```powershell
git diff --name-only origin/main...HEAD
```

Expected: only Engineer 3-owned files, except for explicitly coordinated contract
changes. If an Engineer 4 file appears, stop and move that edit to Engineer 4.

- [ ] **Step 5: Final focused commit**

```powershell
git add web/lib web/components/MultiverseGraph.tsx web/app/sim/[id]/page.tsx
git commit -m "fix: harden multiverse graph demo flow"
```

---

### Task 9: Deploy the Frontend and Prepare Demo Recovery

**Files:** No source-file changes are required unless deployment exposes a verified
frontend bug in an Engineer 3-owned file.

**Preconditions:**

- Checkpoints A, B, and C pass locally.
- Engineer 2 has deployed Railway and provided the HTTPS backend URL.
- The full local demo succeeds twice.

- [ ] **Step 1: Create or open the Vercel account**

Sign in at <https://vercel.com> with the GitHub account that can access
`Luigi-Simon/GrowMe`.

- [ ] **Step 2: Import the repository with the correct root**

Create a new Vercel project, select `Luigi-Simon/GrowMe`, and set:

```text
Root Directory: web
Framework Preset: Next.js
```

- [ ] **Step 3: Add production environment variables**

Add:

```text
NEXT_PUBLIC_API_URL=<Engineer 2's Railway HTTPS URL>
OPENAI_API_KEY=<team OpenAI key>
```

Do not put a trailing slash on `NEXT_PUBLIC_API_URL` unless `lib/api.ts` explicitly
normalizes it.

- [ ] **Step 4: Deploy and verify production**

Open the generated Vercel URL and verify:

1. Setup chat loads.
2. A simulation can be created.
3. The first round runs.
4. A second round runs.
5. A branch appears from the selected parent round.
6. Browser refresh restores the graph.
7. No mixed-content, CORS, or environment-variable errors appear in DevTools.

- [ ] **Step 5: Record the deployment information**

Put the final frontend URL in the shared password document as `FRONTEND_URL`. Give
it to the business/demo team. Do not commit secrets.

- [ ] **Step 6: Prepare the fallback**

Keep these ready before presenting:

- A localhost frontend already open.
- The pre-seeded simulation URL from Engineer 2.
- A refreshed tab showing the seeded multiverse.
- Screenshots of the graph, branch, comparison strip, and Interrogation Room.

If Vercel deployment consumes more than 90 minutes, stop and use localhost. The
working demo is more important than deployment.

## Safe Concurrency

After Task 1 is merged, these may run concurrently:

- Worker A: Task 2 (`web/lib/api.ts`)
- Worker B: Task 3 (`web/lib/layout.ts`)
- Engineer 4: Setup chat or feature components in Engineer 4-owned files

These must remain sequential:

- Task 4 after Task 3
- Task 5 after Tasks 2 and 4
- Task 6 after Engineer 4’s `SidePanel` merge
- Task 7 after Task 6 and Engineer 4’s `CompareStrip` merge
- Task 8 after all included tasks
- Task 9 only after Checkpoint C and Engineer 2's Railway deployment

Never run two agents against `web/app/sim/[id]/page.tsx`, `web/lib/types.ts`, or a
shared lockfile concurrently.

## Definition of Done

Engineer 3 is done when:

- `npm.cmd run lint` succeeds.
- `npm.cmd run build` succeeds.
- The first round can be run from an empty simulation.
- Two rounds on main plus one forked child round render correctly.
- The fork edge starts at the actual parent checkpoint round.
- Clicking a node sends the correct selection to Engineer 4’s panel.
- Refresh reconstructs the same graph from backend data.
- The page handles loading, empty, and error states.
- The graph remains usable at 1280 by 800.
- `git diff --name-only` shows no accidental edits to another engineer’s files.
