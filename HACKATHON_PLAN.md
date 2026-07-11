# GrowMe — Hackathon Execution Plan (for the 4 engineers)

This is OUR playbook for AABW (build kicks off Day 4 — July 11, demos Day 5 — July 12).
Read it once fully before the hackathon. During the hackathon, you only need four
documents:

1. **`WhatYouDo.md`** — your personal role card: what YOU install, research, and
   build. Read your section first if you're new to this repo.
2. **This file** — the timeline, checkpoints, and the AI prompts to paste.
3. `docs/superpowers/plans/2026-07-07-growme-implementation.md` — **"the Plan"**: the
   17 tasks with code skeletons. Your AI agent implements these; you review.
4. `AGENTS.md` (root, `api/`, `web/`) — context the AI agents read. You should read
   them too, once. (`manual_steps.md` has the click-by-click account setup.)

**The golden rule: we are not writing most of the code — Claude Code / Codex is.
Our job is to feed it the right task, review what it produces, run the tests, and
integrate.** A task where you personally type every line is a task done 5x too slow.

---

## 0. The Team

| Person | Role | Owns | Never touches |
|---|---|---|---|
| **Engineer 1 — "Engine"** | Simulation core | `api/src/growme/`: models, llm, engine, fork (Plan Tasks 2–5) | `web/` |
| **Engineer 2 — "Platform"** | Data + API | `api/`: db, setup pipeline, services, routes, interrogation (Tasks 6–9), seed + deploy (16–17) | `web/` |
| **Engineer 3 — "Graph"** | Frontend core | `web/`: types, api client, layout, MultiverseGraph, sim page (Tasks 10, 12) | `api/` |
| **Engineer 4 — "Experience"** | Frontend features | `web/`: setup chat, SidePanel, InterrogationPanel, CompareStrip (Tasks 11, 13–15) | `api/` |

Business teammates: track registration, perks/credits collection, pitch deck, demo
script rehearsal, and pinging partners' booths. Engineers 1–4 do NOT make slides.

**Why ownership boundaries matter:** four people + AI agents editing the same files =
merge hell. Stay in your lane; cross-lane changes go through the owner.

### Git workflow (keep it stupid simple)

- Everyone works on `master` directly? **No.** Each task = one branch named
  `task-N-shortname` (e.g. `task-5-fork`). Merge to `master` yourself as soon as the
  task's tests pass — don't wait for review, we don't have time. Pull `master`
  before starting every new task.
- **Never merge a red test suite to master.** `master` must always demo.
- Commit messages: whatever, as long as they say what changed. The Plan's suggested
  messages are fine.

---

## 1. BEFORE the hackathon (Days 1–3, July 8–10 — do during workshop downtime)

This prep is what makes the build days calm instead of chaotic. Split it up:

- [ ] **Everyone:** clone repo, read root `AGENTS.md` + your folder's `AGENTS.md` +
      skim your assigned tasks in the Plan. Install: Python 3.12 (or let uv fetch it),
      Node 20+, `pip install uv`, Claude Code and/or Codex, Docker Desktop (Eng 2 only).
- [ ] **Everyone:** verify the scaffold runs on your machine:
      `cd api && python -m uv sync && python -m uv run pytest` → 1 passed;
      `cd web && npm i && npm run build` → compiles.
- [ ] **Eng 2:** create the shared Supabase project, put the connection string in the
      team password doc. Create Langfuse Cloud account + keys.
- [ ] **Business team (chase these) + Eng 1 (verify they work):** AABW Perks tab —
      we already have $80 OpenAI API credits (our engine runs on these) — grab any
      extra OpenAI/Anthropic/Groq codes as backups, and AWS credits (for the addon).
      Put every key in the team password doc. **Test the OpenAI key with one real
      API call before Day 4** (command in manual_steps.md §4).
- [ ] **Eng 1 — THE SPIKE (most important prep item):** run Plan Tasks 2–5 early, at
      the latest on Day 3 evening. Task 5's fork test is our go/no-go: if LangGraph
      forking works, the product works. Doing this before the clock starts means we
      begin Day 4 already knowing the hard part is solved. (Yes, this is allowed —
      it's setup/validation; check AABW's fresh-code rules and re-run it live Day 4
      if required.)
- [ ] **Everyone:** copy `api/.env.example` → `api/.env` and
      `web/.env.local.example` → `web/.env.local`, fill from the password doc.
- [ ] **Business team — HARD DEADLINE: confirm our track(s) on Devpost by July 10,
      9:00 PM ICT** (Founder Mode; dual-enter Built with AWS; possibly Financial
      Services II per the research verdict in ForBusiness.md §2b — team votes July 9
      evening). Miss this and we cannot compete. Submission deadline is July 12,
      9:00 AM Hanoi time.
- [ ] **Eng 3 + 4:** read React Flow's quickstart (15 min) and the AI SDK v7 `useChat`
      docs so you can judge whether the AI's frontend code is sane.

---

## 2. HACK DAY (Day 4, July 11) — hour-by-hour

Times are relative to kickoff (T+0). Checkpoints are **mandatory sync moments** —
put phone alarms on them. At each checkpoint: everyone merges green work to
`master`, we run the full stack once, and we consult the cut-line table (§4).

### T+0 → T+0:30 — Kickoff huddle
- Confirm track submission details with business team (Founder Mode + Built with AWS
  dual entry; if the FS II vote was YES, agree which demo scenario — coffee or bank —
  is the primary and whether the FS II reskin is just a different setup conversation).
- Everyone pulls `master`, opens their AI tool in the repo root, confirms env files.

### T+0:30 → T+3 — Parallel block A (foundations)

| Who | Doing | Plan tasks |
|---|---|---|
| Eng 1 | Engine: models → llm → round graph → fork (or re-verify the spike, then help Eng 2) | 2–5 |
| Eng 2 | DB schema on Supabase + repository + setup pipeline | 6–7 |
| Eng 3 | Frontend scaffold check, types, api client, layout module | 10, 12 (lib parts) |
| Eng 4 | Setup chat page + chat API route | 11 |

**CHECKPOINT A (T+3):** `api` tests all green (tasks 2–7). Frontend compiles. If
Task 5 (fork) is not green, EVERYONE stops and swarms it — nothing downstream matters
until it passes.

### T+3 → T+6 — Parallel block B (the spine)

| Who | Doing | Plan tasks |
|---|---|---|
| Eng 1 | Pair with Eng 2 on services (engine↔db seam is the trickiest integration) | 8 |
| Eng 2 | Services + REST/SSE routes, live smoke test with curl | 8 |
| Eng 3 | MultiverseGraph + sim page rendering the real tree endpoint | 12 |
| Eng 4 | SidePanel: run rounds + branching UI (against Eng 2's live API as soon as it's up) | 13 |

**CHECKPOINT B (T+6) — "the spine moment":** one person does setup chat → build →
run 2 rounds → branch → see fork edge on the graph, on ONE machine, end to end.
**This is the minimum demoable product.** Celebrate loudly, then keep going.

### T+6 → T+9 — Parallel block C (the killer feature)

| Who | Doing | Plan tasks |
|---|---|---|
| Eng 1 | Prompt quality pass: run 5+ rounds, read agent actions in Langfuse, tune persona/world prompts until outcomes feel causal, not random. This is what makes judges believe the simulation. | (quality) |
| Eng 2 | Interrogation backend | 9 |
| Eng 3 | CompareStrip charts + node coloring polish | 15 |
| Eng 4 | InterrogationPanel UI | 14 |

**CHECKPOINT C (T+9):** Interrogate an agent about a past round, live, and get an
in-character answer that references its recorded reasoning. Ask about a future round
— it must refuse. That refusal IS the demo's mic-drop; test it explicitly.

### T+9 → T+12 — Hardening + stage insurance
- Eng 2: run `seed_demo.py` against production DB → we now survive dead wifi (Task 16).
- Eng 1 + 2: deploy — backend container to Railway, frontend to Vercel (Task 17).
  If deploy fights back for more than 90 minutes, STOP: we demo from localhost, which
  is completely fine. Deployment is pitch garnish, not the product.
- Eng 3 + 4: UX pass at 1280×800 (projector resolution): loading states, empty
  states, error toasts. Nothing new — only smoothing what exists.
- Everyone: full demo walkthrough twice with the business team driving.

### Evening — Addons (ONLY if checkpoints A–C all passed)
Work the addon list in §5 top-down. One addon at a time, each behind its own branch,
each individually demoable. Sleep is also a valid addon — a rested demo driver beats
a sleepy one with one more feature.

### Day 5 morning (July 12) — Freeze
- **HARD DEADLINE: Devpost submission closes 9:00 AM Hanoi time.** That's the real
  code freeze — plan to stop building by ~7:30 AM at the absolute latest, and treat
  "submitted by 8:30" as the goal. Judging then runs in two rounds (round 1 covers
  every team — likely partly from the submission itself; shortlisted teams pitch on
  stage in round 2), so **record the ~3-minute demo video the night before, while
  everything works** — it may BE our round-1 pitch.
- After the freeze: rehearse, charge laptops, pre-load the seeded simulation in a
  browser tab, screenshot every screen as backup slides.
- One engineer (Eng 4 suggested — they built the flows) drives the live demo.
  Everyone else knows the reset steps if something hangs: refresh → seeded sim tab →
  screenshots. Three fallback layers, ordered.

---

## 3. How to work with the AI agents (this is where we win or lose time)

### The rules

1. **One task = one AI session.** Fresh session per Plan task. Long sessions drift.
2. **Always paste the "kickoff prompt" below** — it forces the agent to read our
   AGENTS.md files and the Plan before writing code.
3. **You review, the AI writes.** Read every diff. You don't need to catch subtle
   bugs (tests do that); you need to catch the AI going off-plan — new dependencies,
   renamed interfaces, "improvements" nobody asked for. If it drifts: stop it, say
   "stick to Task N exactly as written in the plan", continue.
4. **The agent must run the tests itself** and show you the output before you accept.
   Green suite → you merge. Red suite → never merge, no exceptions.
5. **If the AI thrashes for >20 min on one bug:** stop that session, start a new one
   with the debug prompt (below), pasting the exact error. If a second session also
   fails, grab the teammate who owns the neighboring seam and pair on it — 10 minutes
   of two humans beats an hour of AI thrash.

### Prompt: task kickoff (the workhorse — use for every task)

```
Read AGENTS.md at the repo root, then read [api|web]/AGENTS.md.

Open docs/superpowers/plans/2026-07-07-growme-implementation.md and implement
Task [N] ([task name]) exactly as specified: same file paths, same interfaces,
same tests. Follow the task's steps in order, including running the tests and
making them pass. The plan's Interfaces block is a contract with other tasks —
do not rename anything in it.

If a library's current API differs from the plan's snippet, follow the installed
library and tell me what you changed. Do not add dependencies, do not refactor
outside the task's files, do not build anything from later tasks.

When done: show me the test output and a summary of any deviations from the plan.
Do not commit yet — I will review first.
```

### Prompt: debugging (when a task's tests won't go green)

```
Read AGENTS.md and [api|web]/AGENTS.md. We're on Task [N] of
docs/superpowers/plans/2026-07-07-growme-implementation.md.

This exact command fails:
[command]

With this output:
[paste FULL error, not a summary]

Diagnose the root cause before changing anything: read the failing test and the
implementation, state your hypothesis, then make the smallest fix that makes the
test pass. Do not rewrite the module. Do not weaken or delete the test.
```

### Prompt: integration check (use at every checkpoint)

```
Read AGENTS.md. Backend and frontend were built by different people against the
contracts in docs/superpowers/plans/2026-07-07-growme-implementation.md.

Cross-check these seams and list any mismatch WITHOUT changing code yet:
1. web/lib/types.ts vs the JSON actually returned by api routes (tree, rounds, fork)
2. web/lib/api.ts SSE parsing vs the exact event shapes services.run_round_events
   and the interrogation route emit
3. node id / kpi key / agent id conventions in web/lib/layout.ts vs backend values

Report as a table: seam | expected by frontend | produced by backend | verdict.
```

### Prompt: prompt-quality tuning (Eng 1, block C)

```
Read api/AGENTS.md. The simulation engine works but agent behavior needs to feel
CAUSAL, not random — judges must see decision → reaction → KPI movement as a
believable chain.

Run scripts/seed_demo.py style rounds (or reuse a dev simulation), then review the
agent prompts in api/src/growme/engine.py (_agent_prompt) and the world_update
prompt. Improve them so that: (1) the competitor reacts SPECIFICALLY to the
founder's decision, (2) the customer cohort references price sensitivity from the
business context, (3) KPI deltas are proportionate and explained in the narrative.
Keep prompts under 300 tokens each. Don't touch the graph structure or interfaces.
Show me before/after outputs for the same decision.
```

### Prompt: UX polish pass (Eng 3+4, hardening block)

```
Read web/AGENTS.md. Do a polish-only pass on [component/page]: loading states,
empty states, disabled states while SSE streams, and layout at exactly 1280x800.
Do NOT add features, change lib/api.ts contracts, or restructure components.
List each change as: problem → fix.
```

---

## 4. Cut lines — decided NOW so we don't argue at 2am

Consult at every checkpoint. Cut from the top; never cut the bold row.

| If behind at... | Cut | We still have |
|---|---|---|
| Checkpoint B | CompareStrip charts (Task 15) | Graph nodes already show KPIs on click |
| Checkpoint B | Setup chat → replace with a plain textarea that submits one message as the transcript | Same backend path, 30-min swap |
| Checkpoint C | Deployment (Task 17) → demo from localhost | Localhost demos are normal at hackathons |
| Checkpoint C | Live round-running in demo → drive the pre-seeded simulation and run ONE live round only | Seeded multiverse + interrogation still land |
| **Never** | **Fork mechanic (5), branching UI (13), Interrogation (9+14)** | **These ARE the product** |

**Panic protocol:** if at T+6 the spine (Checkpoint B) does not exist, drop the split:
Eng 1+2 pair on backend spine, Eng 3+4 pair on graph+panel only, cut charts AND chat
immediately, aim everything at a 4-node demo with one branch and one interrogation.
A small multiverse that works beats a big one that doesn't.

---

## 5. Addon ladder (evening of Day 4, in strict order)

Each addon: own branch, own AI session, merge only when demoable. The pitch value
per hour drops as you go down — that's why the order is fixed.

1. **Amazon Bedrock route (~1h, qualifies the AWS track)** — needs AWS credits.
   Prompt: *"Read api/AGENTS.md. Add Bedrock as an alternative LLM route per README
   'Enterprise addons': verify LiteLLM routes `bedrock/anthropic.claude-3-5-sonnet-20241022-v2:0`
   when REASONING_MODEL env is set to it and AWS creds are present. No code changes
   should be needed beyond docs + a smoke script proving one Bedrock call works —
   if code changes ARE needed, keep them inside llm.py/config.py."*
   Then the pitch line is real: *"config change, not code change."*
2. **Decision Memo export (~1.5h, the tangible 'organizational memory' artifact)** —
   Prompt: *"Read AGENTS.md files. Add GET /timelines/{id}/memo returning a markdown
   document: business context, each round's decision, KPI trajectory, and every
   agent's actions+reasoning. Frontend: a 'Export decision memo' button on SidePanel that
   downloads it. New endpoint in routes.py + one function in services.py; no schema
   changes."* Judges can HOLD this — print one.
3. **Suggested decisions (~1h, demo lubricant)** — backend endpoint that has the
   reasoning model propose 3 next strategic moves for a timeline; SidePanel shows
   them as one-click chips. Kills dead air in the live demo when nobody can think
   of a decision under pressure.
4. **Langfuse on the projector (~30min)** — a rehearsed 15-second cut to the Langfuse
   trace of a round: "every agent deliberation is traced — this is auditability,
   day one." No code, just rehearsal.
5. **Zep organizational memory (only if everything above is done AND it's before
   midnight)** — ingest a fake "company wiki" at setup so personas cite real org
   facts. Highest wow-per-effort ratio of the deep addons, but it touches the
   persona compiler, so it's last.

---

## 6. Demo-day quick reference (tape this to the table)

```
START BACKEND   cd api && python -m uv run uvicorn growme.main:app --port 8000
START FRONTEND  cd web && npm run dev
RUN TESTS       cd api && python -m uv run pytest -v
RESEED DEMO     cd api && python -m uv run python scripts/seed_demo.py
SEEDED SIM URL  (write it here after seeding: ________________________)

DEMO FLOW (3 min)
  0:00  Problem: strategy decisions are expensive one-shots; the WHY evaporates.
  0:30  Live: coffee-shop context → build → run a round (agents stream in).
  1:30  Branch "$50 vs $100" → timelines diverge on the graph → compare strip.
  2:15  MIC DROP: open failed branch → interrogate Competitor →
        "Why did you undercut us in round 3?" → in-character answer.
        Ask about round 5 → "I cannot know that yet." (frozen time, proven live)
  2:45  Enterprise: Langfuse trace + decision memo + "Bedrock = config flip."

IF IT BREAKS ON STAGE
  1. Refresh browser (SSE hiccup) → 2. Seeded sim tab (pre-run multiverse)
  → 3. Screenshots folder (worst case). Keep talking while switching — silence
  is the only unrecoverable failure.
```
