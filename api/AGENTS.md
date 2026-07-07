# api/ — Simulation Backend (FastAPI + LangGraph)

Read the root `AGENTS.md` first for the product and the multiverse model. This file
tells you how the backend is carved up and the contracts between the pieces.

## Mental model

The backend is a **simulation engine wrapped in a thin HTTP shell**. One LangGraph
graph defines what a "round" is; Postgres checkpoints make every round a point you
can return to; everything else (routes, services, db rows) exists to name, list, and
replay those checkpoints. LLM calls are a utility, not an architecture: every single
one goes through `llm.py` so tracing, retries, fallback, and model swaps happen in
exactly one place.

## Module map and dependency direction

Dependencies point downward only. If you're tempted to import upward (e.g., `engine`
importing `services`), your change is in the wrong layer.

```
main.py          FastAPI app factory. create_app(services) — tests inject stubs,
routes.py        production builds real services in lifespan. Routes hold ZERO
                 logic: parse body → call services → shape response/SSE.
────────────────────────────────────────────────────────────────────────
services.py      The orchestrator. Owns the transaction script for each use case:
                 create simulation, run round (streaming), fork, tree, interrogate.
                 The ONLY module that talks to both engine and db.
────────────────────────────────────────────────────────────────────────
engine.py        The round graph + timeline lifecycle (start/run/fork). Knows
                 nothing about HTTP or SQL. State in, state out, checkpoints.
interrogation.py Pure function: (simulation, timeline, round, agent) → frozen
                 system prompt. Keep it pure — it's the most demo-critical prompt
                 we have and must stay trivially testable.
setup_pipeline.py Chat transcript → BusinessContext → 3 compiled personas.
db.py            Postgres repository for the simulation TREE (simulations/
                 timelines/rounds). NOT for engine state — that's the checkpointer's
                 job. If you're writing engine state to these tables, stop.
────────────────────────────────────────────────────────────────────────
llm.py           reasoning() / fast() / stream_reasoning() / structured().
                 Langfuse wiring lives here. NOBODY calls litellm directly.
models.py        Pydantic models + SimState TypedDict. The vocabulary of the system.
config.py        Settings. The only file allowed to know model ids and env names.
```

`schema.sql` + `scripts/apply_schema.py` set up tables; `scripts/seed_demo.py`
pre-runs the Demo Day simulation (stage insurance — keep it working).

## Contracts you must not drift from

These are the seams between plan tasks. Exact signatures live in the implementation
plan's Interfaces blocks; the load-bearing ones:

- `engine.build_graph(checkpointer)` — checkpointer is INJECTED. Unit tests pass
  `MemorySaver`; production passes `PostgresSaver`. Never construct one inside engine.
- `engine.run_round(graph, thread_id, decision) -> (final_state, checkpoint_id)` —
  the checkpoint_id returned here is what makes a round branchable later. Losing it
  breaks forking and interrogation for that round.
- `engine.fork_timeline(graph, source_thread_id, checkpoint_id, new_thread_id)` —
  the product's core mechanic. `tests/test_fork.py` proves shared-history +
  divergence + source-isolation. **If that test breaks, nothing else matters.**
- `Services.run_round_events(...)` yields dicts `{"type": "agent_action", ...}` then
  a final `{"type": "round_done", ...}`; routes serialize each as an SSE
  `data: <json>\n\n` line. The frontend's SSE reader is written against exactly this.
- `db.get_tree(simulation_id)` returns `{"simulation": ..., "timelines": [...each
  with "rounds": [...]]}` — the shape `web/lib/layout.ts` consumes.

## Invariants (the "why" behind non-obvious code)

- **Round lifecycle:** `apply_decision` clears `actions`; each `*_turn` node appends
  exactly one action; `summarize_round` increments `round_number` and leaves actions
  intact (they're persisted to the rounds table AFTER the graph finishes). So a
  stored round's `round_number` = `final_state["round_number"] - 1`. Don't "fix" this.
- **Token budget:** only per-agent memory summaries (~150 tokens) and KPIs travel
  into the next round's prompts. Raw transcripts go to Postgres for interrogation.
  If you add anything unbounded to `SimState` that feeds prompts, you've reintroduced
  the context-explosion problem this design exists to prevent.
- **LLM failure policy:** `structured()` repairs invalid JSON once, then raises
  `ValueError`. Callers in the engine catch it and substitute a neutral,
  persona-consistent fallback (agent "holds position", KPI delta of zero) — a round
  must NEVER hard-fail mid-demo because a model had a bad moment.
- **Interrogation is frozen time:** the system prompt states the round number and
  forbids knowledge of later rounds. Sessions are an in-memory dict on `Services` —
  fine for our single-process deploy; do not add Redis "to be safe" (YAGNI, addon-tier).
- **KPIs are numbers with clamps** (share/sentiment 0–100). They drive node colors
  and charts; keep them structured output, never free text you parse with regex.

## Testing rules

- Unit tests: `MemorySaver` + monkeypatched `llm.structured` (see `tests/conftest.py`
  fixture `fake_llm`). **No network. No Postgres.** `tests/test_db.py` is the one
  exception and skips itself unless `TEST_DATABASE_URL` is set.
- Route tests inject a `StubServices` object via `create_app(services=...)` — they
  test HTTP shape, not business logic.
- Run everything: `python -m uv run pytest -v` (from `api/`). All green before commit.

## Commands

```
python -m uv sync                                  # install deps
python -m uv run pytest -v                         # tests
python -m uv run uvicorn growme.main:app --port 8000   # run server (needs .env)
python -m uv run python scripts/apply_schema.py    # create tables (needs .env)
python -m uv run python scripts/seed_demo.py       # pre-run demo sim (needs .env)
```

## Definition of done for any backend task

1. The plan task's test exists and passes; the full suite passes.
2. No new direct `litellm` imports outside `llm.py`; no SQL outside `db.py`;
   no model ids outside `config.py`.
3. If you changed a cross-task interface, the plan file was updated in the same commit.
4. Committed with a focused message.
