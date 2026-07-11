# GrowMe — Git for Business Strategy

Our entry for **Agentic AI Build Week 2026** (Founder Mode track — "Organizational
AI Memory"). Branch parallel business timelines simulated by AI agents (customer,
competitor, market). Freeze any moment and interrogate an agent about WHY it acted.

> Full run instructions land with the deploy task. Until then, the docs below are
> the map.

## Start here

| You are... | Read |
|---|---|
| A teammate figuring out your job | [WhatYouDo.md](WhatYouDo.md) |
| A business teammate (pitch/research/ops) | [ForBusiness.md](ForBusiness.md) |
| Setting up accounts/keys/laptop | [manual_steps.md](manual_steps.md) |
| Running the hackathon build | [HACKATHON_PLAN.md](HACKATHON_PLAN.md) |
| An AI agent assigned a build task | [AGENTS.md](AGENTS.md) → the implementation plan |
| Curious about the architecture | [docs/superpowers/specs/](docs/superpowers/specs/2026-07-07-growme-architecture-design.md) |

## Quick verify (after cloning)

```bash
cd api && python -m uv sync && python -m uv run pytest   # → 1 passed
cd ../web && npm install && npm run build                # → compiles
```

## Stack

Next.js + React Flow · FastAPI + LangGraph (Postgres checkpointer = the multiverse) ·
Supabase · LiteLLM (OpenAI) · Langfuse
