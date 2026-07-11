# GrowMe — Agent Onboarding (start here)

## What we are building

**GrowMe is "Git for Business Strategy."** A founder describes their business in a chat.
We compile three AI agents from that description — their **customer** base, their
**competitor**, and the **market** itself — and run the business as a turn-based
simulation. Every strategic decision plays out as a round: agents react, KPIs move,
the world changes. The two features that make this a product and not a toy:

1. **The Multiverse.** Any past round can be *branched*: "what if I had priced at
   $100 instead of $50?" spawns a parallel timeline that shares history up to that
   moment and diverges after. Timelines render as a Git-like graph.
2. **The Interrogation Room.** Any agent at any past round can be put in a chair and
   questioned: "why did you undercut us in round 3?" It answers *from its frozen
   state at that moment* — it knows nothing that happened later.

## Why (read this before making product judgment calls)

This is our entry for **Agentic AI Build Week (AABW)**, Founder Mode track, answering
the "Organizational AI Memory" problem statement: strategic decisions and the
reasoning behind them evaporate when people leave a company. GrowMe checkpoints every
decision *and every stakeholder's reasoning* forever, and keeps it interrogatable.

Judges score: technical quality, enterprise problem fit, **feasibility of real-world
deployment**, and pitch clarity. When you face a trade-off, prefer the option that
(a) keeps the live demo reliable and (b) looks deployable to an enterprise — in that
order. Flashy-but-flaky loses to boring-but-bulletproof.

## The one architectural idea everything hangs on

**LangGraph's Postgres checkpointer IS the multiverse.** We did not build a branching
engine; we exposed one that persistence gives us for free:

- a **timeline** = a LangGraph *thread*
- **branching** = forking a new thread from a *checkpoint*
- **interrogation** = loading a checkpoint's state into a chat with a frozen system prompt

If a change you're making fights this model (e.g., duplicating simulation state
somewhere else, mutating past rounds), stop — you're probably about to break the
product's core mechanic. Rounds are immutable once written.

## Directory map — where to go for your task

| Path | What lives there | Read before working on |
|---|---|---|
| `api/` | Python FastAPI backend: simulation engine, agents, persistence, all LLM calls. **Has its own AGENTS.md — read it.** | anything backend |
| `web/` | Next.js frontend: setup chat, multiverse graph, interrogation UI. **Has its own AGENTS.md — read it.** | anything frontend |
| `docs/superpowers/plans/2026-07-07-growme-implementation.md` | **The implementation plan. Source of truth for what to build**, task by task, with code skeletons, exact interfaces, and tests. If you were assigned "Task N", this is where Task N is defined. | every task |
| `docs/superpowers/specs/2026-07-07-growme-architecture-design.md` | The design spec: architecture rationale, judging strategy, enterprise addons, demo script. | design questions, scope questions |
| `AABW Larpers.md` | The original hackathon pitch document. Historical context only — the spec and plan supersede it (notably: Zep and Bedrock were demoted to addons). | curiosity |
| `HACKATHON_PLAN.md`, `WhatYouDo.md`, `ForBusiness.md`, `manual_steps.md`, `README.md` | Docs for the human team: execution timeline, per-person roles, business playbook, account setup. **Not build specs** — never treat these as task definitions; if they conflict with the implementation plan, the plan wins. | nothing (humans only) |

## Global constraints (violating these = rejected work)

- **Model ids live ONLY in `api/src/growme/config.py`** (env-overridable). Provider is
  OpenAI ($80 credits): reasoning tier `openai/gpt-5.4-mini`, fast tier
  `openai/gpt-5.4-nano`. Quality escape hatch is env-only: `REASONING_MODEL=openai/gpt-5.4`.
- KPI keys are exactly `cash`, `revenue`, `market_share`, `sentiment` (floats;
  the last two clamped 0–100). Agent roles are exactly `customer`, `competitor`,
  `market` with forced ids `cust`, `comp`, `mkt`. These names cross the API boundary —
  frontend types in `web/lib/types.ts` mirror them. Change them nowhere.
- **Bedrock, Zep, auth, multi-tenancy are ADDONS. Do not build them** unless a task
  explicitly says so. Bedrock arrives via env-var swap only (LiteLLM handles routing).
- Backend port **8000**, frontend port **3000**. Env var names are fixed — see
  `api/.env.example` and `web/.env.local.example`.
- Backend unit tests run with **no network and no database** (mocked LLM,
  in-memory checkpointer). Only `api/scripts/` and the running app touch real services.

## How to work

1. Find your task in the implementation plan. Its **Interfaces** block tells you the
   exact names/signatures neighboring tasks rely on — honor them even if you'd name
   things differently; someone else's task was written against them.
2. Backend tasks are TDD: write the failing test from the plan, watch it fail,
   implement, watch it pass. Frontend tasks verify by building and clicking through.
3. Commit after every task (the plan includes the commit step). Small, working commits —
   this is a hackathon; a broken main branch costs us hours we don't have.
4. Plan code is a strong skeleton, not gospel: if a library's current API differs from
   the plan snippet (see version notes in the folder AGENTS.md files), the library wins.
   If an *interface between tasks* must change, update the plan file in the same commit
   so the next agent isn't building against a stale contract.

## Environment notes (this machine)

- Windows 11. `uv` is installed via pip: invoke as **`python -m uv ...`** (e.g.,
  `python -m uv run pytest`). Python 3.12 is pinned via `api/.python-version`.
- Secrets: copy `api/.env.example` → `api/.env` and `web/.env.local.example` →
  `web/.env.local`. Never commit either; `.gitignore` already covers them.
- Live verification needs `OPENAI_API_KEY` and a Supabase `DATABASE_URL` in `api/.env`.
