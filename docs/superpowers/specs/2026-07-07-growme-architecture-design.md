# GrowMe — Architecture & Tech Stack Design

**Date:** 2026-07-07
**Event:** Agentic AI Build Week (AABW), July 8–12, Ho Chi Minh City — hack days July 11–12
**Primary track:** Founder Mode (problem statement: *Organizational AI Memory — The Capability Layer for the AI Enterprise*)
**Multiplier track:** Built with AWS (kept as an addon — see §9)

---

## 1. Elevator Pitch

GrowMe is "Git for Business Strategy." Instead of betting the company on one plan, founders branch parallel timelines: AI agents representing customers, competitors, and market forces react to each strategic decision across simulated rounds. When a timeline succeeds or fails, the user opens the **Interrogation Room** — freezing the simulation at any past node and questioning an agent directly about *why* it acted the way it did.

**Founder Mode framing:** every strategic decision, the context around it, and the reasoning of every simulated stakeholder is checkpointed forever. When the person who made the call leaves the company, the *why* stays interrogatable. GrowMe is organizational AI memory you can argue with.

## 2. Judging Fit

AABW judges on four dimensions ("Production Deployments, Not Trophies"):

| Criterion | How GrowMe answers it |
|---|---|
| Technical implementation quality | Real multi-agent orchestration with forkable persisted state — not a prompt chain |
| Enterprise problem effectiveness | Direct answer to the Organizational AI Memory problem statement |
| Feasibility of real-world deployment | Postgres + FastAPI + containerized backend — stack enterprises already run; Langfuse tracing built in |
| Business impact & pitch clarity | Two visual wow moments: branching multiverse graph, live agent interrogation |

**Partner perks to claim at kickoff:** extra API credits from the Perks tab (we already hold $80 of OpenAI credits — grab OpenAI/Anthropic/Groq codes as backups); Langfuse is a technology partner (bonus-prize potential for partner-tool usage).

## 3. System Architecture

```
┌────────────────────────── Vercel ──────────────────────────┐
│  Next.js (App Router, TypeScript)                          │
│  • Setup chat (Vercel AI SDK useChat)                      │
│  • Multiverse graph (React Flow / xyflow)                  │
│  • Interrogation Room chat (streaming)                     │
│  • Metrics panels (Recharts)                               │
└──────────────┬─────────────────────────────────────────────┘
               │ REST + SSE
┌──────────────▼─────────────── Docker (Railway / App Runner) ┐
│  FastAPI (Python 3.12)                                      │
│  ┌─────────────────────────────────────────────┐            │
│  │ Multiverse Engine (LangGraph)               │            │
│  │  simulation round graph:                    │            │
│  │  decision → agent turns → world update →    │            │
│  │  summarize → (next round | end)             │            │
│  │  PostgresSaver checkpointer = time machine  │            │
│  └─────────────────────────────────────────────┘            │
│  • Persona Compiler (setup JSON → agent prompts)            │
│  • Interrogation service (checkpoint → frozen chat)         │
│  • LiteLLM router (OpenAI fast tier / reasoning tier;       │
│    Bedrock|Anthropic|Kimi = config swap)                    │
│  • Langfuse tracing on every LLM call                       │
└──────────────┬──────────────────────────────────────────────┘
               │
        Supabase Postgres
        (checkpoints + simulation tree + metrics)
```

Two deployable units. The frontend reads the simulation tree from the backend API, which reads Postgres — so previously-run timelines always render even if a live simulation misbehaves during the demo.

## 4. Tech Stack (definitive)

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind, shadcn/ui | Fast AI-assisted scaffolding, Vercel deploy in minutes |
| Multiverse graph | React Flow (xyflow) | Gold standard for node/edge branching UIs |
| Chat UIs | Vercel AI SDK (`useChat`) | Streaming chat with minimal code, SSE-compatible |
| Charts | Recharts | Simple round-over-round metric lines |
| Backend | Python 3.12, FastAPI, uv | Async SSE streaming; LangGraph's native ecosystem |
| Agent engine | LangGraph (Python) + `PostgresSaver` checkpointer | Checkpoint/fork/time-travel is the product mechanic, free |
| Database | Supabase Postgres | Zero-setup managed Postgres; migration story to RDS |
| LLM routing | LiteLLM | One API for all providers; provider swap = env var |
| LLM fast tier | OpenAI `gpt-5.4-nano` | Round summaries, world-state compression |
| LLM reasoning tier | OpenAI `gpt-5.4-mini` (env-swap to `gpt-5.4` if quality demands) | Agent decisions, persona generation, interrogation |
| Observability | Langfuse Cloud | Partner bonus + live trace of agents deliberating is demo material |
| Backend hosting | Docker → Railway (or AWS App Runner if credits make it trivial) | One `Dockerfile`, no infra yak-shaving |

**Deliberately excluded from core:** Amazon Bedrock (addon §9), Zep (addon §9), Redis (Postgres suffices), AutoGen/CrewAI (LangGraph owns orchestration).

## 5. Core Components

### 5.1 Pre-Processor (conversational setup)
Chat UI collects business context; a reasoning-tier call with structured output produces a `BusinessContext` JSON: product, price point, budget, target audience, named competitors, 90-day goal, market conditions. The **Persona Compiler** then generates 3–4 agent personas from it:

- **Customer Cohort** — psychographic profile of the target demographic; outputs demand/sentiment reactions
- **Competitor** — a named rival with resources and aggression level; outputs counter-moves
- **Market Forces** — macro conditions, seasonality, shocks; outputs environment shifts
- *(optional 4th)* **Ops/Supply** — internal capacity constraint agent

Each persona is a system prompt plus a structured `AgentProfile` (goals, constraints, memory summary) stored in Postgres.

### 5.2 Multiverse Engine (LangGraph)
One `StateGraph` models a simulation round:

```
user_decision → customer_turn → competitor_turn → market_turn
             → world_update → summarize_round → END (await next decision)
```

- **State:** `SimulationState` — business KPIs (cash, revenue, market share, sentiment 0-100), world facts, per-agent memory summaries, round number, event log.
- **Checkpointing:** `PostgresSaver` writes a checkpoint per node execution. Each **timeline = one LangGraph thread**.
- **Branching:** to branch at round N with a different decision, fork the thread from the round-N checkpoint (`checkpoint_id`) into a new `thread_id` and inject the alternate decision via `update_state`. Both timelines share history up to N and diverge after — exactly Git semantics.
- **World update:** a deterministic-ish reducer (reasoning-tier call with structured output) converts the three agents' actions into KPI deltas. KPIs are numbers, not vibes — they color the graph nodes (green/amber/red) and feed the charts.

### 5.3 Summarization Pipeline (token management)
After each round, the fast tier compresses the round's full dialogue into (a) a 2-sentence round summary for the tree UI and (b) updated per-agent memory summaries (~150 tokens each). Only summaries + KPIs travel forward into the next round's context. Raw transcripts stay in Postgres for the Interrogation Room. Context per round stays bounded (~2K tokens) regardless of tree depth.

### 5.4 Interrogation Room (killer feature)
User clicks any node in any timeline → picks an agent → backend loads the checkpoint's state for that exact round: the agent's persona, its memory summary *as of that moment*, the world state, and its action + raw reasoning from the transcript. A chat session starts with a hard system-prompt boundary: *"It is round N. You know nothing after this moment."* Streamed over SSE to the frontend. This is both the demo climax and the Founder Mode answer: decisions stay interrogatable forever.

### 5.5 Simulation tree API
`simulations` → `timelines` (thread_id, parent_timeline, forked_at_round) → `rounds` (checkpoint_id, decision, summary, KPIs, transcript). One `GET /simulations/{id}/tree` returns the whole multiverse for React Flow to render; nodes carry KPI colors and summaries for hover.

## 6. Data Flow (end-to-end)

1. **Setup:** chat → `BusinessContext` JSON → personas compiled → simulation row created → root timeline thread started.
2. **Play a round:** user enters a decision (or picks a suggested one) → `POST /timelines/{id}/rounds` → LangGraph runs the round graph (SSE streams agent actions live to the UI) → checkpoint + KPIs + summary persisted → new node appears on the graph.
3. **Branch:** user right-clicks node → "Branch with different decision" → `POST /timelines/{id}/fork {round, decision}` → new thread forked from checkpoint → rounds run on the new branch. Parallel branches can run concurrently (independent threads).
4. **Interrogate:** click node → pick agent → `POST /interrogations {timeline, round, agent}` → frozen chat session.
5. **Compare:** side panel charts KPI trajectories of any two timelines (the "A/B test readout" moment).

## 7. Error Handling & Demo Resilience

- **LLM failures:** LiteLLM retries + fallback chain (70b → 8b → alternate provider). Structured-output calls validate with Pydantic; one repair-reprompt on parse failure, then a neutral default delta so a round never hard-fails.
- **Resumability:** rounds are checkpoint-based; a crashed round re-runs from the last checkpoint. No partial-state corruption by construction.
- **Demo mode:** a seeded, pre-run simulation (6 rounds, 3 branches, one dramatic failure branch) ships in the DB. The live demo *extends* it; if wifi or a provider dies on stage, the pre-run tree and a cached interrogation still work.
- **Timeouts:** each agent turn capped (~30s) with a persona-consistent fallback action.

## 8. Testing Strategy (hackathon-appropriate)

- **Engine tests (pytest, mocked LLM):** fork-at-round-N produces correct shared/diverged history; state isolation between branches; summarizer keeps context under budget; KPI reducer handles malformed agent output.
- **One golden-path integration test** with real (fast-tier) LLM: setup → 2 rounds → fork → 1 round → interrogate.
- **Frontend:** manual + demo-mode walkthrough. No component tests — hackathon.

## 9. Enterprise-Ready Addons (build only if time permits, in this order)

1. **Amazon Bedrock route** — add a Bedrock model to LiteLLM config; move reasoning tier onto Claude-on-Bedrock. ~1 hour, qualifies the Built with AWS multiplier track. *Pitch line: "Enterprises route through their own Bedrock VPC endpoint with a config change — no code change."*
2. **Zep temporal knowledge graph** — ingest company docs at setup so personas ground in real org knowledge (the MiroFish trick); market as the persistent "organizational memory" layer for the Founder Mode narrative.
3. **Decision Memo export** — one-click markdown/PDF: the branch's decisions, KPI outcomes, and each agent's reasoning. The tangible "corporate memory" artifact judges can hold.
4. **Auth + workspaces** — Clerk (fastest) or Cognito (AWS story); multi-tenant `org_id` scoping on all tables (add the column from day one, enforce later).
5. **IaC** — Terraform for the backend + RDS. Speaks directly to "deployment feasibility."
6. **Datadog** (partner) — container metrics dashboard, shown for 5 seconds in the pitch.

Langfuse is **not** an addon — it's wired in from the first LLM call.

## 10. Build Plan (2 hack days)

**Day 1 — the engine and the tree:**
- AM: repo scaffold (monorepo: `web/` + `api/`), Supabase up, LiteLLM + Langfuse wired, `SimulationState` + round graph running in terminal with checkpoints
- PM: fork mechanic verified end-to-end; FastAPI endpoints + SSE; React Flow tree rendering live rounds; setup chat producing `BusinessContext`

**Day 2 — the killer feature and the pitch:**
- AM: Interrogation Room end-to-end; KPI charts + node coloring; demo-mode seed script
- PM: polish pass on graph UX; Bedrock addon if time; pitch deck + demo script; rehearse twice

**Demo script (3 min):** 30s problem (strategy decisions are expensive one-shots and their rationale evaporates) → 60s live: set up a coffee-shop chain decision, run rounds, branch "$50 vs $100 pricing," watch timelines diverge → 60s climax: open the failed branch, interrogate the Competitor: *"Why did you undercut us in round 3?"* — it answers from frozen memory → 30s enterprise close: Langfuse trace on screen, decision memo, "config-flip Bedrock deploy."

## 11. Risks

| Risk | Mitigation |
|---|---|
| OpenAI rate limits / credit burn during live demo | Demo-mode pre-run tree; LiteLLM provider fallback; usage cap on the account; claim backup providers' credits |
| LangGraph fork semantics surprise us | Prove fork mechanic in a terminal spike **first thing Day 1 AM** — it de-risks the whole product |
| Simulation feels arbitrary to judges | Numeric KPIs with visible cause→effect in summaries; keep rounds to 3–4 agents so causality reads clearly |
| Scope creep into addons | Addons strictly gated behind a working demo script |
