# GrowMe Implementation Plan (AABW Hackathon)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build GrowMe — a branching multi-agent business-strategy simulator ("Git for Business Strategy") with an Interrogation Room — demo-ready for AABW Demo Day (Founder Mode track, Organizational AI Memory problem statement).

**Architecture:** Next.js + React Flow frontend (Vercel) talks REST/SSE to a Python FastAPI backend running a LangGraph simulation engine whose Postgres checkpointer IS the multiverse: each timeline is a thread, branching is forking a thread from a checkpoint, and interrogation loads a checkpoint into a frozen chat. All LLM calls route through LiteLLM (OpenAI two-tier) with Langfuse tracing.

**Tech Stack:** Python 3.12, FastAPI, LangGraph + `langgraph-checkpoint-postgres`, LiteLLM, Langfuse, Supabase Postgres, psycopg3 · Next.js 16 (App Router, TS), @xyflow/react, Vercel AI SDK (`@ai-sdk/react`, `@ai-sdk/openai`), Tailwind, Recharts.

## Global Constraints

- Python 3.12 managed with `uv` (invoke as `python -m uv ...` on this machine); Node 20+; backend port **8000**, frontend port **3000**.
- Scaffolded versions (already installed in `web/`): **Next.js 16**, **AI SDK `ai@7` / `@ai-sdk/react@4`**, `@xyflow/react@12`, `recharts@3`. Where Task 11's chat snippets assume AI SDK v5 idioms, verify against the installed v7 API (`useChat`, `sendMessage`, message `parts`) and adapt.
- LLM provider is **OpenAI** (we have $80 API credits). Exact LiteLLM ids: reasoning tier `openai/gpt-5.4-mini`, fast tier `openai/gpt-5.4-nano` (verified against OpenAI's pricing page July 2026: $0.75/$4.50 and $0.20/$1.25 per M tokens — $80 is ample). If agent quality feels weak during prompt tuning, upgrade via env var only: `REASONING_MODEL=openai/gpt-5.4`. Never hardcode model ids outside `api/src/growme/config.py` (exception: the frontend setup-chat route hardcodes its own small-talk model).
- Bedrock/Zep/auth are **addons** — do not build them in these tasks. Bedrock arrives via env-var swap only (documented in Task 17).
- Env var names: `DATABASE_URL`, `OPENAI_API_KEY`, `REASONING_MODEL`, `FAST_MODEL`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_HOST`; frontend: `NEXT_PUBLIC_API_URL`, `OPENAI_API_KEY`.
- KPIs are exactly: `cash`, `revenue`, `market_share`, `sentiment` (floats; sentiment & market_share 0–100).
- Agent roles are exactly: `customer`, `competitor`, `market`.
- Engine unit tests use LangGraph `MemorySaver` and mocked LLM calls — no network, no Postgres. Only `scripts/` and the running app touch real services.
- Commit after every task (steps include commits). Repo root is the existing git repo.

---

### Task 1: Backend scaffold, config, health endpoint

**Files:**
- Create: `.gitignore`, `api/pyproject.toml`, `api/.env.example`, `api/src/growme/__init__.py`, `api/src/growme/config.py`, `api/src/growme/main.py`, `api/tests/__init__.py`, `api/tests/test_health.py`

**Interfaces:**
- Produces: `growme.config.settings` (pydantic-settings singleton) and `growme.main.create_app(services=None) -> FastAPI` used by every later backend task.

- [ ] **Step 1: Create `.gitignore` at repo root**

```gitignore
__pycache__/
.venv/
*.pyc
.env
.pytest_cache/
node_modules/
.next/
.vercel
```

- [ ] **Step 2: Create `api/pyproject.toml`**

```toml
[project]
name = "growme"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi>=0.115",
    "uvicorn[standard]>=0.30",
    "langgraph>=0.2.60",
    "langgraph-checkpoint-postgres>=2.0",
    "litellm>=1.55",
    "langfuse>=2.50",
    "pydantic>=2.9",
    "pydantic-settings>=2.5",
    "psycopg[binary,pool]>=3.2",
]

[dependency-groups]
dev = ["pytest>=8", "httpx>=0.27"]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.hatch.build.targets.wheel]
packages = ["src/growme"]

[tool.pytest.ini_options]
pythonpath = ["src"]
```

- [ ] **Step 3: Create `api/.env.example`**

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/growme
OPENAI_API_KEY=sk-...
REASONING_MODEL=openai/gpt-5.4-mini
FAST_MODEL=openai/gpt-5.4-nano
LANGFUSE_PUBLIC_KEY=
LANGFUSE_SECRET_KEY=
LANGFUSE_HOST=https://cloud.langfuse.com
```

- [ ] **Step 4: Create `api/src/growme/config.py`**

```python
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@localhost:5432/growme"
    openai_api_key: str = ""
    reasoning_model: str = "openai/gpt-5.4-mini"
    fast_model: str = "openai/gpt-5.4-nano"
    langfuse_public_key: str = ""
    langfuse_secret_key: str = ""
    langfuse_host: str = "https://cloud.langfuse.com"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
```

- [ ] **Step 5: Create `api/src/growme/main.py` and empty `api/src/growme/__init__.py`, `api/tests/__init__.py`**

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


def create_app(services=None) -> FastAPI:
    app = FastAPI(title="GrowMe API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.state.services = services

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()
```

- [ ] **Step 6: Write the failing test `api/tests/test_health.py`**

```python
from fastapi.testclient import TestClient
from growme.main import create_app


def test_health():
    client = TestClient(create_app())
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}
```

- [ ] **Step 7: Install and run tests**

Run (from `api/`): `uv sync && uv run pytest -v`
Expected: `test_health PASSED`

- [ ] **Step 8: Commit**

```bash
git add .gitignore api/
git commit -m "feat: backend scaffold with config and health endpoint"
```

---

### Task 2: Domain models

**Files:**
- Create: `api/src/growme/models.py`, `api/tests/test_models.py`

**Interfaces:**
- Produces (exact names, all Pydantic `BaseModel` unless noted):
  - `KPIs(cash: float, revenue: float, market_share: float, sentiment: float)`
  - `BusinessContext(product: str, price_point: float, budget: float, audience: str, competitors: list[str], goal: str, market_conditions: str)`
  - `AgentProfile(id: str, role: Literal["customer","competitor","market"], name: str, persona: str, goals: str, memory_summary: str = "")`
  - `AgentAction(agent_id: str = "", action: str, reasoning: str)`
  - `KPIDelta(cash: float = 0, revenue: float = 0, market_share: float = 0, sentiment: float = 0, narrative: str)`
  - `RoundSummary(summary: str, memory_updates: dict[str, str])`
  - `SimState` (**TypedDict**, LangGraph state): `round_number: int, decision: str, kpis: dict, agents: list[dict], actions: list[dict], world_facts: str, summary: str`
  - `initial_kpis(ctx: BusinessContext) -> dict`

- [ ] **Step 1: Write failing test `api/tests/test_models.py`**

```python
from growme.models import BusinessContext, KPIDelta, initial_kpis


CTX = BusinessContext(
    product="Specialty coffee subscription",
    price_point=50.0,
    budget=20000.0,
    audience="Urban professionals 25-40",
    competitors=["BeanBox"],
    goal="1000 subscribers in 90 days",
    market_conditions="Crowded but growing market",
)


def test_initial_kpis_from_context():
    k = initial_kpis(CTX)
    assert k == {"cash": 20000.0, "revenue": 0.0, "market_share": 5.0, "sentiment": 50.0}


def test_kpi_delta_defaults():
    d = KPIDelta(narrative="quiet week")
    assert d.cash == 0 and d.sentiment == 0
```

- [ ] **Step 2: Run test to verify it fails**

Run: `uv run pytest tests/test_models.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'growme.models'`

- [ ] **Step 3: Create `api/src/growme/models.py`**

```python
from typing import Literal, TypedDict

from pydantic import BaseModel


class KPIs(BaseModel):
    cash: float
    revenue: float
    market_share: float
    sentiment: float


class BusinessContext(BaseModel):
    product: str
    price_point: float
    budget: float
    audience: str
    competitors: list[str]
    goal: str
    market_conditions: str


class AgentProfile(BaseModel):
    id: str
    role: Literal["customer", "competitor", "market"]
    name: str
    persona: str
    goals: str
    memory_summary: str = ""


class AgentAction(BaseModel):
    agent_id: str = ""
    action: str
    reasoning: str


class KPIDelta(BaseModel):
    cash: float = 0
    revenue: float = 0
    market_share: float = 0
    sentiment: float = 0
    narrative: str


class RoundSummary(BaseModel):
    summary: str
    memory_updates: dict[str, str]


class SimState(TypedDict):
    round_number: int
    decision: str
    kpis: dict
    agents: list[dict]
    actions: list[dict]
    world_facts: str
    summary: str


def initial_kpis(ctx: BusinessContext) -> dict:
    return {"cash": ctx.budget, "revenue": 0.0, "market_share": 5.0, "sentiment": 50.0}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `uv run pytest tests/test_models.py -v`
Expected: 2 PASSED

- [ ] **Step 5: Commit**

```bash
git add api/src/growme/models.py api/tests/test_models.py
git commit -m "feat: domain models and initial KPI derivation"
```

---

### Task 3: LLM router (LiteLLM two-tier + structured output + Langfuse)

**Files:**
- Create: `api/src/growme/llm.py`, `api/tests/test_llm.py`

**Interfaces:**
- Consumes: `growme.config.settings`
- Produces:
  - `reasoning(messages: list[dict]) -> str`
  - `fast(messages: list[dict]) -> str`
  - `stream_reasoning(messages: list[dict]) -> Iterator[str]` (yields text chunks)
  - `structured(messages: list[dict], schema: type[BaseModel], tier: str = "reasoning") -> BaseModel` — validates JSON, one repair reprompt on failure, raises `ValueError` after second failure.

- [ ] **Step 1: Write failing test `api/tests/test_llm.py`**

Mock `litellm.completion` — no network in tests.

```python
from unittest.mock import patch

import pytest
from pydantic import BaseModel

from growme import llm


class Pet(BaseModel):
    name: str
    age: int


def _resp(content: str):
    class Msg:  # minimal litellm response shape
        pass

    m = Msg()
    m.content = content
    choice = Msg()
    choice.message = m
    r = Msg()
    r.choices = [choice]
    return r


def test_structured_parses_valid_json():
    with patch("growme.llm.litellm.completion", return_value=_resp('{"name":"Rex","age":3}')):
        pet = llm.structured([{"role": "user", "content": "give pet"}], Pet)
    assert pet == Pet(name="Rex", age=3)


def test_structured_repairs_once_then_raises():
    bad = _resp("not json at all")
    with patch("growme.llm.litellm.completion", side_effect=[bad, _resp('{"name":"Rex","age":3}')]) as mock:
        pet = llm.structured([{"role": "user", "content": "give pet"}], Pet)
    assert pet.name == "Rex" and mock.call_count == 2

    with patch("growme.llm.litellm.completion", side_effect=[bad, bad]):
        with pytest.raises(ValueError):
            llm.structured([{"role": "user", "content": "give pet"}], Pet)
```

- [ ] **Step 2: Run test to verify it fails**

Run: `uv run pytest tests/test_llm.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'growme.llm'`

- [ ] **Step 3: Create `api/src/growme/llm.py`**

```python
import json
import os
from typing import Iterator

import litellm
from pydantic import BaseModel, ValidationError

from .config import settings

os.environ.setdefault("OPENAI_API_KEY", settings.openai_api_key)

if settings.langfuse_public_key:
    os.environ["LANGFUSE_PUBLIC_KEY"] = settings.langfuse_public_key
    os.environ["LANGFUSE_SECRET_KEY"] = settings.langfuse_secret_key
    os.environ["LANGFUSE_HOST"] = settings.langfuse_host
    litellm.success_callback = ["langfuse"]
    litellm.failure_callback = ["langfuse"]


def _complete(model: str, messages: list[dict], **kwargs) -> str:
    resp = litellm.completion(
        model=model,
        messages=messages,
        fallbacks=[settings.fast_model],
        num_retries=2,
        timeout=30,
        **kwargs,
    )
    return resp.choices[0].message.content


def reasoning(messages: list[dict]) -> str:
    return _complete(settings.reasoning_model, messages)


def fast(messages: list[dict]) -> str:
    return _complete(settings.fast_model, messages)


def stream_reasoning(messages: list[dict]) -> Iterator[str]:
    resp = litellm.completion(
        model=settings.reasoning_model, messages=messages, stream=True, timeout=30
    )
    for chunk in resp:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta


def structured(messages: list[dict], schema: type[BaseModel], tier: str = "reasoning") -> BaseModel:
    model = settings.reasoning_model if tier == "reasoning" else settings.fast_model
    sys = (
        "Respond ONLY with a single JSON object matching this JSON schema. "
        "No prose, no markdown fences.\n" + json.dumps(schema.model_json_schema())
    )
    msgs = [{"role": "system", "content": sys}, *messages]
    raw = _complete(model, msgs, response_format={"type": "json_object"})
    try:
        return schema.model_validate_json(raw)
    except ValidationError:
        repair = msgs + [
            {"role": "assistant", "content": raw},
            {"role": "user", "content": "That JSON did not match the schema. Reply with corrected JSON only."},
        ]
        raw2 = _complete(model, repair, response_format={"type": "json_object"})
        try:
            return schema.model_validate_json(raw2)
        except ValidationError as e:
            raise ValueError(f"LLM failed structured output for {schema.__name__}") from e
```

- [ ] **Step 4: Run tests to verify pass**

Run: `uv run pytest tests/test_llm.py -v`
Expected: 2 PASSED

- [ ] **Step 5: Commit**

```bash
git add api/src/growme/llm.py api/tests/test_llm.py
git commit -m "feat: two-tier LiteLLM router with structured output and Langfuse"
```

---

### Task 4: Round engine (LangGraph simulation round)

**Files:**
- Create: `api/src/growme/engine.py`, `api/tests/test_engine.py`, `api/tests/conftest.py`

**Interfaces:**
- Consumes: `growme.llm.structured`, models from Task 2.
- Produces:
  - `build_graph(checkpointer) -> CompiledStateGraph` — round graph over `SimState`: `apply_decision → customer_turn → competitor_turn → market_turn → world_update → summarize_round`
  - `run_round(graph, thread_id: str, decision: str) -> tuple[dict, str]` — returns (final state, checkpoint_id)
  - `start_timeline(graph, thread_id: str, ctx: BusinessContext, agents: list[dict]) -> None`

- [ ] **Step 1: Create shared fake-LLM fixture `api/tests/conftest.py`**

```python
import pytest

from growme.models import AgentAction, KPIDelta, RoundSummary


@pytest.fixture
def fake_llm(monkeypatch):
    """Deterministic structured() replacement. Records calls."""
    calls = []

    def fake_structured(messages, schema, tier="reasoning"):
        calls.append(schema.__name__)
        if schema is AgentAction:
            return AgentAction(action="acts predictably", reasoning="because test")
        if schema is KPIDelta:
            return KPIDelta(cash=-1000, revenue=2000, market_share=1, sentiment=5, narrative="steady growth")
        if schema is RoundSummary:
            return RoundSummary(summary="A calm round.", memory_updates={})
        raise AssertionError(f"unexpected schema {schema}")

    monkeypatch.setattr("growme.engine.llm.structured", fake_structured)
    return calls
```

- [ ] **Step 2: Write failing test `api/tests/test_engine.py`**

```python
from langgraph.checkpoint.memory import MemorySaver

from growme.engine import build_graph, run_round, start_timeline
from growme.models import BusinessContext

CTX = BusinessContext(
    product="Coffee subscription", price_point=50, budget=20000,
    audience="Urban pros", competitors=["BeanBox"],
    goal="1000 subs", market_conditions="Crowded market",
)

AGENTS = [
    {"id": "cust", "role": "customer", "name": "Urban Pros", "persona": "busy, value-driven", "goals": "good coffee cheap", "memory_summary": ""},
    {"id": "comp", "role": "competitor", "name": "BeanBox", "persona": "aggressive incumbent", "goals": "defend share", "memory_summary": ""},
    {"id": "mkt", "role": "market", "name": "Market", "persona": "macro forces", "goals": "none", "memory_summary": ""},
]


def test_one_round_updates_state(fake_llm):
    graph = build_graph(MemorySaver())
    start_timeline(graph, "t1", CTX, AGENTS)
    state, checkpoint_id = run_round(graph, "t1", "Launch at $50")

    assert state["round_number"] == 2          # incremented after round 1
    assert len(state["actions"]) == 3           # one per agent
    assert state["kpis"]["cash"] == 19000       # 20000 - 1000
    assert state["kpis"]["revenue"] == 2000
    assert state["summary"] == "A calm round."
    assert isinstance(checkpoint_id, str) and checkpoint_id
```

- [ ] **Step 3: Run test to verify it fails**

Run: `uv run pytest tests/test_engine.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'growme.engine'`

- [ ] **Step 4: Create `api/src/growme/engine.py`**

```python
from langgraph.graph import END, START, StateGraph

from . import llm
from .models import AgentAction, BusinessContext, KPIDelta, RoundSummary, SimState, initial_kpis

ROLE_ORDER = ["customer", "competitor", "market"]


def _clamp(v: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, v))


def _agent_prompt(agent: dict, state: SimState) -> list[dict]:
    prior = "\n".join(f'- {a["agent_id"]}: {a["action"]}' for a in state["actions"]) or "none yet"
    return [
        {"role": "system", "content": (
            f'You are {agent["name"]}, the {agent["role"]} in a business simulation. '
            f'Persona: {agent["persona"]}. Goals: {agent["goals"]}. '
            f'Your memory so far: {agent["memory_summary"] or "fresh start"}.'
        )},
        {"role": "user", "content": (
            f'Round {state["round_number"]}. World: {state["world_facts"]}\n'
            f'Business KPIs: {state["kpis"]}\n'
            f'The founder just decided: "{state["decision"]}"\n'
            f'Actions already taken this round:\n{prior}\n'
            f'React in character with ONE concrete action and your private reasoning.'
        )},
    ]


def _make_turn(role: str):
    def turn(state: SimState) -> dict:
        agent = next(a for a in state["agents"] if a["role"] == role)
        try:
            action = llm.structured(_agent_prompt(agent, state), AgentAction)
        except ValueError:
            action = AgentAction(action="holds position and observes", reasoning="fallback: model error")
        action.agent_id = agent["id"]
        return {"actions": state["actions"] + [action.model_dump()]}
    return turn


def _apply_decision(state: SimState) -> dict:
    return {"actions": []}


def _world_update(state: SimState) -> dict:
    msgs = [{"role": "user", "content": (
        f'Current KPIs: {state["kpis"]}. Founder decision: "{state["decision"]}".\n'
        f'Agent actions this round: {[a["action"] for a in state["actions"]]}\n'
        f'World before: {state["world_facts"]}\n'
        f'Produce realistic KPI deltas (cash/revenue absolute, market_share/sentiment in points) '
        f'and a one-sentence narrative of the new world state.'
    )}]
    try:
        delta = llm.structured(msgs, KPIDelta)
    except ValueError:
        delta = KPIDelta(narrative="No significant market movement.")
    k = state["kpis"]
    kpis = {
        "cash": k["cash"] + delta.cash,
        "revenue": k["revenue"] + delta.revenue,
        "market_share": _clamp(k["market_share"] + delta.market_share, 0, 100),
        "sentiment": _clamp(k["sentiment"] + delta.sentiment, 0, 100),
    }
    return {"kpis": kpis, "world_facts": delta.narrative}


def _summarize_round(state: SimState) -> dict:
    msgs = [{"role": "user", "content": (
        f'Round {state["round_number"]} events: decision "{state["decision"]}", '
        f'actions {[(a["agent_id"], a["action"]) for a in state["actions"]]}, '
        f'world now: {state["world_facts"]}.\n'
        f'Write a 2-sentence round summary, plus a <=150-token updated memory per agent id '
        f'({[a["id"] for a in state["agents"]]}) in memory_updates.'
    )}]
    try:
        rs = llm.structured(msgs, RoundSummary, tier="fast")
    except ValueError:
        rs = RoundSummary(summary=f'Round {state["round_number"]} completed.', memory_updates={})
    agents = [
        {**a, "memory_summary": rs.memory_updates.get(a["id"], a["memory_summary"])}
        for a in state["agents"]
    ]
    return {"summary": rs.summary, "agents": agents, "round_number": state["round_number"] + 1}


def build_graph(checkpointer):
    g = StateGraph(SimState)
    g.add_node("apply_decision", _apply_decision)
    g.add_node("customer_turn", _make_turn("customer"))
    g.add_node("competitor_turn", _make_turn("competitor"))
    g.add_node("market_turn", _make_turn("market"))
    g.add_node("world_update", _world_update)
    g.add_node("summarize_round", _summarize_round)
    g.add_edge(START, "apply_decision")
    g.add_edge("apply_decision", "customer_turn")
    g.add_edge("customer_turn", "competitor_turn")
    g.add_edge("competitor_turn", "market_turn")
    g.add_edge("market_turn", "world_update")
    g.add_edge("world_update", "summarize_round")
    g.add_edge("summarize_round", END)
    return g.compile(checkpointer=checkpointer)


def start_timeline(graph, thread_id: str, ctx: BusinessContext, agents: list[dict]) -> None:
    graph.update_state(
        {"configurable": {"thread_id": thread_id}},
        {
            "round_number": 1,
            "decision": "",
            "kpis": initial_kpis(ctx),
            "agents": agents,
            "actions": [],
            "world_facts": ctx.market_conditions,
            "summary": "",
        },
        as_node="__start__",
    )


def run_round(graph, thread_id: str, decision: str) -> tuple[dict, str]:
    cfg = {"configurable": {"thread_id": thread_id}}
    final = graph.invoke({"decision": decision}, cfg)
    checkpoint_id = graph.get_state(cfg).config["configurable"]["checkpoint_id"]
    return final, checkpoint_id
```

- [ ] **Step 5: Run tests to verify pass**

Run: `uv run pytest tests/test_engine.py -v`
Expected: PASS. If `update_state(..., as_node="__start__")` errors on your langgraph version, replace `start_timeline` with a plain `graph.update_state(config, values)` call (no `as_node`) — assert the test still passes.

- [ ] **Step 6: Commit**

```bash
git add api/src/growme/engine.py api/tests/test_engine.py api/tests/conftest.py
git commit -m "feat: LangGraph round engine with checkpointed simulation state"
```

---

### Task 5: Fork mechanic (the multiverse) — Day-1 de-risk spike

**Files:**
- Modify: `api/src/growme/engine.py` (append function)
- Test: `api/tests/test_fork.py`

**Interfaces:**
- Produces: `fork_timeline(graph, source_thread_id: str, checkpoint_id: str, new_thread_id: str) -> None` — new thread whose state equals the source checkpoint; running rounds on it must not affect the source thread.

- [ ] **Step 1: Write failing test `api/tests/test_fork.py`**

```python
from langgraph.checkpoint.memory import MemorySaver

from growme.engine import build_graph, fork_timeline, run_round, start_timeline
from tests.test_engine import AGENTS, CTX


def test_fork_shares_history_then_diverges(fake_llm):
    graph = build_graph(MemorySaver())
    start_timeline(graph, "main", CTX, AGENTS)

    _, cp1 = run_round(graph, "main", "Price at $50")
    state_main_r2, _ = run_round(graph, "main", "Double ad spend")

    # Fork from the end of round 1 and take a different decision
    fork_timeline(graph, "main", cp1, "branch-a")
    state_branch, _ = run_round(graph, "branch-a", "Price at $100")

    # Shared history: fork starts where round 1 ended (round_number 2 → runs round 2)
    assert state_branch["round_number"] == 3
    assert state_branch["decision"] == "Price at $100"

    # Divergence: main is untouched by the branch run
    cfg_main = {"configurable": {"thread_id": "main"}}
    assert graph.get_state(cfg_main).values["decision"] == "Double ad spend"
    assert state_main_r2["round_number"] == 3
```

- [ ] **Step 2: Run test to verify it fails**

Run: `uv run pytest tests/test_fork.py -v`
Expected: FAIL with `ImportError: cannot import name 'fork_timeline'`

- [ ] **Step 3: Append to `api/src/growme/engine.py`**

```python
def fork_timeline(graph, source_thread_id: str, checkpoint_id: str, new_thread_id: str) -> None:
    src = graph.get_state(
        {"configurable": {"thread_id": source_thread_id, "checkpoint_id": checkpoint_id}}
    )
    graph.update_state(
        {"configurable": {"thread_id": new_thread_id}},
        dict(src.values),
        as_node="__start__",
    )
```

- [ ] **Step 4: Run tests to verify pass**

Run: `uv run pytest tests/test_fork.py -v`
Expected: PASS — **this test passing proves the entire product mechanic.** If it fails on langgraph semantics, fix here before ANY later task; everything depends on it.

- [ ] **Step 5: Commit**

```bash
git add api/src/growme/engine.py api/tests/test_fork.py
git commit -m "feat: timeline forking from checkpoints (multiverse mechanic)"
```

---

### Task 6: Database schema + repository

**Files:**
- Create: `api/schema.sql`, `api/src/growme/db.py`, `api/scripts/apply_schema.py`, `api/tests/test_db.py`

**Interfaces:**
- Consumes: `settings.database_url`
- Produces (module `growme.db`):
  - `get_pool() -> ConnectionPool` (lazy singleton)
  - `create_simulation(name, business_context: dict, agents: list[dict]) -> str` (uuid)
  - `create_timeline(simulation_id, thread_id, label, parent_timeline_id=None, forked_at_round=None) -> str`
  - `add_round(timeline_id, round_number, decision, checkpoint_id, kpis: dict, summary, actions: list[dict]) -> str`
  - `get_round(timeline_id, round_number) -> dict | None`
  - `get_simulation(simulation_id) -> dict | None`
  - `get_timeline(timeline_id) -> dict | None`
  - `get_tree(simulation_id) -> dict` — `{"simulation": {...}, "timelines": [{...timeline, "rounds": [...]}]}`

- [ ] **Step 1: Create `api/schema.sql`**

```sql
create extension if not exists pgcrypto;

create table if not exists simulations (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    business_context jsonb not null,
    agents jsonb not null,
    created_at timestamptz not null default now()
);

create table if not exists timelines (
    id uuid primary key default gen_random_uuid(),
    simulation_id uuid not null references simulations(id) on delete cascade,
    thread_id text not null unique,
    label text not null,
    parent_timeline_id uuid references timelines(id),
    forked_at_round int,
    created_at timestamptz not null default now()
);

create table if not exists rounds (
    id uuid primary key default gen_random_uuid(),
    timeline_id uuid not null references timelines(id) on delete cascade,
    round_number int not null,
    decision text not null,
    checkpoint_id text not null,
    kpis jsonb not null,
    summary text not null,
    actions jsonb not null,
    created_at timestamptz not null default now(),
    unique (timeline_id, round_number)
);
```

- [ ] **Step 2: Create `api/scripts/apply_schema.py`**

```python
import pathlib

import psycopg

from growme.config import settings

sql = (pathlib.Path(__file__).parent.parent / "schema.sql").read_text()
with psycopg.connect(settings.database_url, autocommit=True) as conn:
    conn.execute(sql)
print("schema applied")
```

- [ ] **Step 3: Create `api/src/growme/db.py`**

```python
from functools import lru_cache

from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool

from .config import settings


@lru_cache(maxsize=1)
def get_pool() -> ConnectionPool:
    return ConnectionPool(settings.database_url, kwargs={"row_factory": dict_row}, open=True)


def _one(query: str, params: tuple):
    with get_pool().connection() as conn:
        return conn.execute(query, params).fetchone()


def create_simulation(name: str, business_context: dict, agents: list[dict]) -> str:
    row = _one(
        "insert into simulations (name, business_context, agents) values (%s, %s, %s) returning id",
        (name, Jsonb(business_context), Jsonb(agents)),
    )
    return str(row["id"])


def create_timeline(simulation_id: str, thread_id: str, label: str,
                    parent_timeline_id: str | None = None, forked_at_round: int | None = None) -> str:
    row = _one(
        "insert into timelines (simulation_id, thread_id, label, parent_timeline_id, forked_at_round) "
        "values (%s, %s, %s, %s, %s) returning id",
        (simulation_id, thread_id, label, parent_timeline_id, forked_at_round),
    )
    return str(row["id"])


def add_round(timeline_id: str, round_number: int, decision: str, checkpoint_id: str,
              kpis: dict, summary: str, actions: list[dict]) -> str:
    row = _one(
        "insert into rounds (timeline_id, round_number, decision, checkpoint_id, kpis, summary, actions) "
        "values (%s, %s, %s, %s, %s, %s, %s) returning id",
        (timeline_id, round_number, decision, checkpoint_id, Jsonb(kpis), summary, Jsonb(actions)),
    )
    return str(row["id"])


def get_round(timeline_id: str, round_number: int) -> dict | None:
    return _one("select * from rounds where timeline_id = %s and round_number = %s",
                (timeline_id, round_number))


def get_simulation(simulation_id: str) -> dict | None:
    return _one("select * from simulations where id = %s", (simulation_id,))


def get_timeline(timeline_id: str) -> dict | None:
    return _one("select * from timelines where id = %s", (timeline_id,))


def get_tree(simulation_id: str) -> dict:
    sim = get_simulation(simulation_id)
    with get_pool().connection() as conn:
        timelines = conn.execute(
            "select * from timelines where simulation_id = %s order by created_at", (simulation_id,)
        ).fetchall()
        for t in timelines:
            t["rounds"] = conn.execute(
                "select round_number, decision, checkpoint_id, kpis, summary, actions "
                "from rounds where timeline_id = %s order by round_number", (t["id"],)
            ).fetchall()
    return {"simulation": sim, "timelines": timelines}
```

- [ ] **Step 4: Write integration test `api/tests/test_db.py`** (skips without a test DB)

```python
import os

import pytest

pytestmark = pytest.mark.skipif(
    not os.environ.get("TEST_DATABASE_URL"), reason="TEST_DATABASE_URL not set"
)


def test_roundtrip(monkeypatch):
    monkeypatch.setattr("growme.db.settings.database_url", os.environ["TEST_DATABASE_URL"])
    from growme import db
    db.get_pool.cache_clear()

    sim = db.create_simulation("t", {"product": "x"}, [{"id": "a"}])
    tl = db.create_timeline(sim, f"thread-{sim}", "main")
    db.add_round(tl, 1, "launch", "cp-1", {"cash": 1.0}, "sum", [])

    tree = db.get_tree(sim)
    assert tree["timelines"][0]["rounds"][0]["decision"] == "launch"
```

- [ ] **Step 5: Set up Supabase + verify**

1. Create a free project at supabase.com → copy the **connection string (URI, port 5432 session mode)** into `api/.env` as `DATABASE_URL`.
2. Run: `uv run python scripts/apply_schema.py` → Expected: `schema applied`
3. Run: `TEST_DATABASE_URL=<same url> uv run pytest tests/test_db.py -v` (PowerShell: `$env:TEST_DATABASE_URL="<url>"; uv run pytest tests/test_db.py -v`) → Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add api/schema.sql api/scripts/apply_schema.py api/src/growme/db.py api/tests/test_db.py
git commit -m "feat: Postgres schema and repository for simulation tree"
```

---

### Task 7: Setup pipeline (context extraction + persona compiler)

**Files:**
- Create: `api/src/growme/setup_pipeline.py`, `api/tests/test_setup_pipeline.py`

**Interfaces:**
- Consumes: `llm.structured`, `BusinessContext`, `AgentProfile`
- Produces:
  - `extract_context(transcript: list[dict]) -> BusinessContext` — transcript is chat messages `[{"role","content"}]`
  - `compile_personas(ctx: BusinessContext) -> list[dict]` — exactly 3 `AgentProfile` dicts with roles `customer`, `competitor`, `market` and ids `cust`, `comp`, `mkt` (forced, not LLM-chosen)

- [ ] **Step 1: Write failing test `api/tests/test_setup_pipeline.py`**

```python
from unittest.mock import patch

from growme.models import AgentProfile, BusinessContext
from growme.setup_pipeline import compile_personas, extract_context
from tests.test_engine import CTX


def test_extract_context_calls_llm():
    with patch("growme.setup_pipeline.llm.structured", return_value=CTX) as m:
        ctx = extract_context([{"role": "user", "content": "I sell coffee"}])
    assert ctx.product == "Coffee subscription"
    assert m.call_args.args[1] is BusinessContext


class _Personas(list):
    pass


def test_compile_personas_forces_roles_and_ids():
    llm_personas = [
        AgentProfile(id="x", role="customer", name="Buyers", persona="p", goals="g"),
        AgentProfile(id="y", role="competitor", name="BeanBox", persona="p", goals="g"),
        AgentProfile(id="z", role="market", name="Market", persona="p", goals="g"),
    ]
    with patch("growme.setup_pipeline._generate_personas", return_value=llm_personas):
        agents = compile_personas(CTX)
    assert [a["id"] for a in agents] == ["cust", "comp", "mkt"]
    assert [a["role"] for a in agents] == ["customer", "competitor", "market"]
```

- [ ] **Step 2: Run test to verify it fails**

Run: `uv run pytest tests/test_setup_pipeline.py -v`
Expected: FAIL with `ModuleNotFoundError`

- [ ] **Step 3: Create `api/src/growme/setup_pipeline.py`**

```python
from pydantic import BaseModel

from . import llm
from .models import AgentProfile, BusinessContext

ROLE_IDS = {"customer": "cust", "competitor": "comp", "market": "mkt"}


def extract_context(transcript: list[dict]) -> BusinessContext:
    convo = "\n".join(f'{m["role"]}: {m["content"]}' for m in transcript)
    return llm.structured(
        [{"role": "user", "content": (
            "Extract the business context from this founder conversation. "
            "Infer sensible values for anything not stated explicitly.\n\n" + convo
        )}],
        BusinessContext,
    )


class _PersonaSet(BaseModel):
    personas: list[AgentProfile]


def _generate_personas(ctx: BusinessContext) -> list[AgentProfile]:
    result = llm.structured(
        [{"role": "user", "content": (
            f"Business: {ctx.model_dump_json()}\n"
            "Create exactly 3 simulation agent personas, one per role: "
            "'customer' (the target demographic as a collective psychographic), "
            "'competitor' (the most threatening named competitor), "
            "'market' (macro market forces). Vivid persona, concrete goals."
        )}],
        _PersonaSet,
    ).personas
    return result


def compile_personas(ctx: BusinessContext) -> list[dict]:
    by_role = {p.role: p for p in _generate_personas(ctx)}
    agents = []
    for role, forced_id in ROLE_IDS.items():
        p = by_role.get(role) or AgentProfile(
            id=forced_id, role=role, name=role.title(), persona="generic", goals="react realistically"
        )
        p.id = forced_id
        agents.append(p.model_dump())
    return agents
```

- [ ] **Step 4: Run tests to verify pass**

Run: `uv run pytest tests/test_setup_pipeline.py -v`
Expected: 2 PASSED

- [ ] **Step 5: Commit**

```bash
git add api/src/growme/setup_pipeline.py api/tests/test_setup_pipeline.py
git commit -m "feat: business context extraction and persona compiler"
```

---

### Task 8: Services layer + simulation/round/fork/tree API (with SSE)

**Files:**
- Create: `api/src/growme/services.py`, `api/src/growme/routes.py`, `api/tests/test_routes.py`
- Modify: `api/src/growme/main.py`

**Interfaces:**
- Consumes: everything from Tasks 4–7.
- Produces:
  - `Services` class: `create_simulation(transcript) -> dict{simulation_id, timeline_id}`; `run_round_events(timeline_id, decision) -> Iterator[dict]` (events: `{"type": "agent_action"|"kpis"|"round_done", ...}`); `fork(timeline_id, round_number, decision_label) -> dict{timeline_id}`; `tree(simulation_id) -> dict`
  - `build_production_services() -> Services` (PostgresSaver-backed)
  - HTTP: `POST /simulations`, `GET /simulations/{id}/tree`, `POST /timelines/{id}/rounds` (SSE), `POST /timelines/{id}/fork`
  - SSE wire format: lines of `data: <json>\n\n`, ending with `data: {"type":"round_done",...}`

- [ ] **Step 1: Create `api/src/growme/services.py`**

```python
import json
import uuid
from typing import Iterator

from . import db, engine
from .models import BusinessContext
from .setup_pipeline import compile_personas, extract_context


class Services:
    def __init__(self, graph):
        self.graph = graph

    def create_simulation(self, transcript: list[dict]) -> dict:
        ctx = extract_context(transcript)
        agents = compile_personas(ctx)
        sim_id = db.create_simulation(ctx.product, ctx.model_dump(), agents)
        thread_id = f"tl-{uuid.uuid4()}"
        timeline_id = db.create_timeline(sim_id, thread_id, "main")
        engine.start_timeline(self.graph, thread_id, ctx, agents)
        return {"simulation_id": sim_id, "timeline_id": timeline_id}

    def run_round_events(self, timeline_id: str, decision: str) -> Iterator[dict]:
        tl = db.get_timeline(timeline_id)
        cfg = {"configurable": {"thread_id": tl["thread_id"]}}
        for update in self.graph.stream({"decision": decision}, cfg, stream_mode="updates"):
            for node, out in update.items():
                if node.endswith("_turn") and out.get("actions"):
                    yield {"type": "agent_action", "action": out["actions"][-1]}
        snapshot = self.graph.get_state(cfg)
        state = snapshot.values
        checkpoint_id = snapshot.config["configurable"]["checkpoint_id"]
        round_number = state["round_number"] - 1  # engine already incremented
        db.add_round(timeline_id, round_number, decision, checkpoint_id,
                     state["kpis"], state["summary"], state["actions"])
        yield {"type": "round_done", "round_number": round_number,
               "kpis": state["kpis"], "summary": state["summary"]}

    def fork(self, timeline_id: str, round_number: int, label: str) -> dict:
        tl = db.get_timeline(timeline_id)
        rnd = db.get_round(timeline_id, round_number)
        new_thread = f"tl-{uuid.uuid4()}"
        engine.fork_timeline(self.graph, tl["thread_id"], rnd["checkpoint_id"], new_thread)
        new_id = db.create_timeline(tl["simulation_id"], new_thread, label,
                                    parent_timeline_id=timeline_id, forked_at_round=round_number)
        return {"timeline_id": new_id}

    def tree(self, simulation_id: str) -> dict:
        return db.get_tree(simulation_id)


def build_production_services() -> Services:
    from psycopg import Connection
    from psycopg.rows import dict_row
    from langgraph.checkpoint.postgres import PostgresSaver

    from .config import settings

    conn = Connection.connect(
        settings.database_url, autocommit=True, prepare_threshold=0, row_factory=dict_row
    )
    saver = PostgresSaver(conn)
    saver.setup()
    return Services(engine.build_graph(saver))
```

- [ ] **Step 2: Create `api/src/growme/routes.py`**

```python
import json

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

router = APIRouter()


class CreateSimulationBody(BaseModel):
    transcript: list[dict]


class RoundBody(BaseModel):
    decision: str


class ForkBody(BaseModel):
    round_number: int
    label: str


def _sse(events):
    for e in events:
        yield f"data: {json.dumps(e)}\n\n"


@router.post("/simulations")
def create_simulation(body: CreateSimulationBody, request: Request):
    return request.app.state.services.create_simulation(body.transcript)


@router.get("/simulations/{simulation_id}/tree")
def tree(simulation_id: str, request: Request):
    return request.app.state.services.tree(simulation_id)


@router.post("/timelines/{timeline_id}/rounds")
def run_round(timeline_id: str, body: RoundBody, request: Request):
    events = request.app.state.services.run_round_events(timeline_id, body.decision)
    return StreamingResponse(_sse(events), media_type="text/event-stream")


@router.post("/timelines/{timeline_id}/fork")
def fork(timeline_id: str, body: ForkBody, request: Request):
    return request.app.state.services.fork(timeline_id, body.round_number, body.label)
```

- [ ] **Step 3: Modify `api/src/growme/main.py`** (replace file)

```python
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes import router


def create_app(services=None) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        if app.state.services is None:
            from .services import build_production_services
            app.state.services = build_production_services()
        yield

    app = FastAPI(title="GrowMe API", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.state.services = services
    app.include_router(router)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()
```

- [ ] **Step 4: Write failing test `api/tests/test_routes.py`** (stub services — no DB/LLM)

```python
import json

from fastapi.testclient import TestClient

from growme.main import create_app


class StubServices:
    def create_simulation(self, transcript):
        return {"simulation_id": "sim-1", "timeline_id": "tl-1"}

    def run_round_events(self, timeline_id, decision):
        yield {"type": "agent_action", "action": {"agent_id": "comp", "action": "undercuts"}}
        yield {"type": "round_done", "round_number": 1, "kpis": {"cash": 1.0}, "summary": "s"}

    def fork(self, timeline_id, round_number, label):
        return {"timeline_id": "tl-2"}

    def tree(self, simulation_id):
        return {"simulation": {"id": simulation_id}, "timelines": []}


def client():
    return TestClient(create_app(services=StubServices()))


def test_create_and_tree():
    c = client()
    assert c.post("/simulations", json={"transcript": []}).json()["timeline_id"] == "tl-1"
    assert c.get("/simulations/sim-1/tree").json()["simulation"]["id"] == "sim-1"


def test_round_sse_stream():
    c = client()
    r = c.post("/timelines/tl-1/rounds", json={"decision": "launch"})
    events = [json.loads(line[6:]) for line in r.text.strip().split("\n\n")]
    assert events[0]["type"] == "agent_action"
    assert events[-1]["type"] == "round_done"


def test_fork():
    c = client()
    r = c.post("/timelines/tl-1/fork", json={"round_number": 1, "label": "alt price"})
    assert r.json()["timeline_id"] == "tl-2"
```

- [ ] **Step 5: Run all tests**

Run: `uv run pytest -v`
Expected: all PASS (test_health included — `create_app(None)` only builds production services inside lifespan, and TestClient in test_health triggers lifespan... **if test_health now fails trying to connect to Postgres, change it to `TestClient(create_app(services=object()))`**).

- [ ] **Step 6: Smoke-test live (real DB + OpenAI key in `api/.env`)**

Run: `uv run uvicorn growme.main:app --port 8000` then in another shell:
`curl -N -X POST localhost:8000/simulations -H "content-type: application/json" -d "{\"transcript\":[{\"role\":\"user\",\"content\":\"I run a specialty coffee subscription, $50/mo, $20k budget, targeting urban professionals, main competitor BeanBox, goal 1000 subscribers in 90 days\"}]}"`
Expected: JSON with `simulation_id` and `timeline_id`. Then run a round with the returned timeline id and watch SSE events stream.

- [ ] **Step 7: Commit**

```bash
git add api/src/growme/services.py api/src/growme/routes.py api/src/growme/main.py api/tests/test_routes.py
git commit -m "feat: simulation services and REST/SSE API"
```

---

### Task 9: Interrogation Room (backend)

**Files:**
- Create: `api/src/growme/interrogation.py`, `api/tests/test_interrogation.py`
- Modify: `api/src/growme/routes.py`, `api/src/growme/services.py`

**Interfaces:**
- Produces:
  - `build_frozen_prompt(simulation: dict, timeline: dict, round_row: dict, agent: dict) -> str`
  - `Services.start_interrogation(timeline_id, round_number, agent_id) -> dict{session_id, opening}`
  - `Services.interrogate(session_id, message) -> Iterator[str]` (text chunks)
  - HTTP: `POST /interrogations` `{timeline_id, round_number, agent_id}`; `POST /interrogations/{session_id}/messages` `{content}` → SSE of `{"type":"chunk","text":...}` then `{"type":"done"}`
  - Sessions are an in-memory dict on `Services` (`self.interrogations`) — acceptable for hackathon single-process deploy.

- [ ] **Step 1: Write failing test `api/tests/test_interrogation.py`**

```python
from growme.interrogation import build_frozen_prompt

SIM = {"business_context": {"product": "coffee"}, "agents": [
    {"id": "comp", "role": "competitor", "name": "BeanBox", "persona": "aggressive", "goals": "defend", "memory_summary": "saw rival launch"}
]}
TL = {"label": "main"}
ROUND = {"round_number": 3, "decision": "Price at $50",
         "kpis": {"cash": 1.0, "revenue": 2.0, "market_share": 6.0, "sentiment": 55.0},
         "summary": "Price war started.",
         "actions": [{"agent_id": "comp", "action": "undercut to $39", "reasoning": "defend share at all costs"}]}


def test_frozen_prompt_contains_moment_and_boundary():
    p = build_frozen_prompt(SIM, TL, ROUND, SIM["agents"][0])
    assert "round 3" in p.lower()
    assert "undercut to $39" in p
    assert "defend share at all costs" in p       # private reasoning is interrogatable
    assert "know nothing" in p.lower()            # time boundary enforced
```

- [ ] **Step 2: Run test to verify it fails**

Run: `uv run pytest tests/test_interrogation.py -v`
Expected: FAIL with `ModuleNotFoundError`

- [ ] **Step 3: Create `api/src/growme/interrogation.py`**

```python
def build_frozen_prompt(simulation: dict, timeline: dict, round_row: dict, agent: dict) -> str:
    my_actions = [a for a in round_row["actions"] if a["agent_id"] == agent["id"]]
    action_log = "\n".join(f'- action: {a["action"]}\n  private reasoning: {a["reasoning"]}' for a in my_actions)
    return (
        f'You are {agent["name"]}, the {agent["role"]} agent in a business simulation '
        f'(timeline "{timeline["label"]}").\n'
        f'Persona: {agent["persona"]}. Goals: {agent["goals"]}.\n'
        f'TIME IS FROZEN at the end of round {round_row["round_number"]}. '
        f'You know NOTHING about any later round. Never speculate about the future as fact.\n'
        f'The founder decided: "{round_row["decision"]}". World state: {round_row["summary"]}\n'
        f'KPIs at this moment: {round_row["kpis"]}\n'
        f'Your memory: {agent["memory_summary"] or "early days"}\n'
        f'Your actions this round:\n{action_log or "- none"}\n\n'
        f'The founder is now interrogating you about WHY you acted as you did. '
        f'Answer in character, candidly revealing your private reasoning when asked.'
    )
```

- [ ] **Step 4: Run test to verify pass**

Run: `uv run pytest tests/test_interrogation.py -v`
Expected: PASS

- [ ] **Step 5: Add session methods to `Services` in `api/src/growme/services.py`**

Add to `__init__`: `self.interrogations: dict[str, list[dict]] = {}`. Append methods:

```python
    def start_interrogation(self, timeline_id: str, round_number: int, agent_id: str) -> dict:
        from .interrogation import build_frozen_prompt

        tl = db.get_timeline(timeline_id)
        sim = db.get_simulation(tl["simulation_id"])
        rnd = db.get_round(timeline_id, round_number)
        agent = next(a for a in sim["agents"] if a["id"] == agent_id)
        session_id = str(uuid.uuid4())
        self.interrogations[session_id] = [
            {"role": "system", "content": build_frozen_prompt(sim, tl, rnd, agent)}
        ]
        return {"session_id": session_id,
                "opening": f'{agent["name"]} sits across from you, frozen at round {round_number}.'}

    def interrogate(self, session_id: str, message: str):
        from . import llm

        history = self.interrogations[session_id]
        history.append({"role": "user", "content": message})
        full = ""
        for chunk in llm.stream_reasoning(history):
            full += chunk
            yield chunk
        history.append({"role": "assistant", "content": full})
```

- [ ] **Step 6: Add routes to `api/src/growme/routes.py`**

```python
class InterrogationBody(BaseModel):
    timeline_id: str
    round_number: int
    agent_id: str


class MessageBody(BaseModel):
    content: str


@router.post("/interrogations")
def start_interrogation(body: InterrogationBody, request: Request):
    return request.app.state.services.start_interrogation(
        body.timeline_id, body.round_number, body.agent_id
    )


@router.post("/interrogations/{session_id}/messages")
def interrogate(session_id: str, body: MessageBody, request: Request):
    def gen():
        for chunk in request.app.state.services.interrogate(session_id, body.content):
            yield f"data: {json.dumps({'type': 'chunk', 'text': chunk})}\n\n"
        yield f"data: {json.dumps({'type': 'done'})}\n\n"
    return StreamingResponse(gen(), media_type="text/event-stream")
```

- [ ] **Step 7: Run all tests, then commit**

Run: `uv run pytest -v` → Expected: all PASS

```bash
git add api/src/growme/interrogation.py api/src/growme/services.py api/src/growme/routes.py api/tests/test_interrogation.py
git commit -m "feat: interrogation room with frozen-time agent chat"
```

---

### Task 10: Frontend scaffold

**Files:**
- Create: `web/` via create-next-app, `web/.env.local.example`, `web/lib/types.ts`

**Interfaces:**
- Produces: Next.js 15 app with Tailwind; shared TS types matching the API (`Tree`, `Timeline`, `Round`, `Agent`).

- [ ] **Step 1: Scaffold** (from repo root)

Run: `npx create-next-app@latest web --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*" --use-npm --yes`
Then: `cd web && npm i @xyflow/react recharts ai @ai-sdk/react @ai-sdk/openai`

- [ ] **Step 2: Create `web/.env.local.example`** (copy to `.env.local` with real values)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
OPENAI_API_KEY=sk-...
```

- [ ] **Step 3: Create `web/lib/types.ts`**

```typescript
export type KPIs = { cash: number; revenue: number; market_share: number; sentiment: number };

export type Agent = {
  id: string; role: "customer" | "competitor" | "market";
  name: string; persona: string; goals: string; memory_summary: string;
};

export type Round = {
  round_number: number; decision: string; checkpoint_id: string;
  kpis: KPIs; summary: string;
  actions: { agent_id: string; action: string; reasoning: string }[];
};

export type Timeline = {
  id: string; label: string; parent_timeline_id: string | null;
  forked_at_round: number | null; rounds: Round[];
};

export type Tree = {
  simulation: { id: string; name: string; agents: Agent[] };
  timelines: Timeline[];
};

export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
```

- [ ] **Step 4: Verify dev server**

Run: `npm run dev` → open http://localhost:3000 → default Next page renders without console errors.

- [ ] **Step 5: Commit**

```bash
git add web/
git commit -m "feat: Next.js frontend scaffold with shared API types"
```

---

### Task 11: Setup chat (pre-processor)

**Files:**
- Create: `web/app/api/chat/route.ts`, `web/app/page.tsx` (replace)

**Interfaces:**
- Consumes: backend `POST /simulations` (Task 8); OpenAI directly for chat small talk via `@ai-sdk/openai`.
- Produces: `/` page — chat that gathers business context, then "Build my multiverse" button posts the transcript to the backend and routes to `/sim/[id]?tl=[timelineId]`.

- [ ] **Step 1: Create `web/app/api/chat/route.ts`**

```typescript
import { openai } from "@ai-sdk/openai";
import { streamText, convertToModelMessages, UIMessage } from "ai";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const result = streamText({
    model: openai("gpt-5.4-mini"),
    system:
      "You are GrowMe's setup analyst. In at most 4 short questions, gather: product, price point, " +
      "budget, target audience, main competitors, 90-day goal, market conditions. Be brisk and friendly. " +
      "When you have enough, say: 'I have everything — hit **Build my multiverse** when ready.'",
    messages: await convertToModelMessages(messages),
  });
  return result.toUIMessageStreamResponse();
}
```

*(Installed AI SDK is **v7** (`ai@7`): `result.toUIMessageStreamResponse()` is deprecated in v7 but still works; the v7-preferred form is the top-level `createUIMessageStreamResponse` helper. Check the installed package's TypeScript types and use whichever compiles clean — do not guess from memory.)*

- [ ] **Step 2: Replace `web/app/page.tsx`**

```tsx
"use client";
import { useChat } from "@ai-sdk/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { API } from "@/lib/types";

export default function SetupPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [building, setBuilding] = useState(false);
  const { messages, sendMessage } = useChat();

  async function build() {
    setBuilding(true);
    const transcript = messages.map((m) => ({
      role: m.role,
      content: m.parts.map((p) => (p.type === "text" ? p.text : "")).join(""),
    }));
    const r = await fetch(`${API}/simulations`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcript }),
    });
    const { simulation_id, timeline_id } = await r.json();
    router.push(`/sim/${simulation_id}?tl=${timeline_id}`);
  }

  return (
    <main className="mx-auto flex h-screen max-w-2xl flex-col p-6">
      <h1 className="text-2xl font-bold">GrowMe — Strategy Multiverse</h1>
      <p className="mb-4 text-sm text-gray-500">Tell me about your business. I'll build the simulation.</p>
      <div className="flex-1 space-y-3 overflow-y-auto rounded border p-4">
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "text-right" : ""}>
            <span className={`inline-block rounded-lg px-3 py-2 ${m.role === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"}`}>
              {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
            </span>
          </div>
        ))}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => { e.preventDefault(); if (input.trim()) { sendMessage({ text: input }); setInput(""); } }}
      >
        <input className="flex-1 rounded border px-3 py-2" value={input}
               onChange={(e) => setInput(e.target.value)} placeholder="I run a specialty coffee subscription..." />
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">Send</button>
        <button type="button" onClick={build} disabled={building || messages.length < 2}
                className="rounded bg-emerald-600 px-4 py-2 text-white disabled:opacity-40">
          {building ? "Compiling agents..." : "Build my multiverse"}
        </button>
      </form>
    </main>
  );
}
```

- [ ] **Step 3: Verify end-to-end**

Backend running on :8000 with real keys; `npm run dev`; chat 2–3 messages about a coffee business; click **Build my multiverse**; Expected: redirect to `/sim/<uuid>?tl=<uuid>` (404 page for now is fine — route exists next task). Check Langfuse dashboard shows the extraction + persona traces.

- [ ] **Step 4: Commit**

```bash
git add web/app/api/chat/route.ts web/app/page.tsx
git commit -m "feat: conversational setup chat with simulation build handoff"
```

---

### Task 12: Multiverse graph page (React Flow)

**Files:**
- Create: `web/lib/api.ts`, `web/lib/layout.ts`, `web/components/MultiverseGraph.tsx`, `web/app/sim/[id]/page.tsx`

**Interfaces:**
- Consumes: `GET /simulations/{id}/tree`, types from Task 10.
- Produces:
  - `web/lib/api.ts`: `getTree(simId): Promise<Tree>`, `runRound(timelineId, decision, onEvent): Promise<void>` (SSE reader), `forkTimeline(timelineId, roundNumber, label): Promise<{timeline_id: string}>`, `startInterrogation(...)`, `sendInterrogation(...)` — the last two used in Task 14.
  - Graph node id convention: `` `${timelineId}:${round_number}` ``; node click callback `onSelect(timelineId, round)` consumed by side panel (Task 13).

- [ ] **Step 1: Create `web/lib/api.ts`**

```typescript
import { API, Tree } from "./types";

export async function getTree(simId: string): Promise<Tree> {
  const r = await fetch(`${API}/simulations/${simId}/tree`, { cache: "no-store" });
  return r.json();
}

async function readSSE(res: Response, onEvent: (e: any) => void) {
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf("\n\n")) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 2);
      if (line.startsWith("data: ")) onEvent(JSON.parse(line.slice(6)));
    }
  }
}

export async function runRound(timelineId: string, decision: string, onEvent: (e: any) => void) {
  const res = await fetch(`${API}/timelines/${timelineId}/rounds`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ decision }),
  });
  await readSSE(res, onEvent);
}

export async function forkTimeline(timelineId: string, roundNumber: number, label: string) {
  const r = await fetch(`${API}/timelines/${timelineId}/fork`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ round_number: roundNumber, label }),
  });
  return r.json() as Promise<{ timeline_id: string }>;
}

export async function startInterrogation(timelineId: string, roundNumber: number, agentId: string) {
  const r = await fetch(`${API}/interrogations`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ timeline_id: timelineId, round_number: roundNumber, agent_id: agentId }),
  });
  return r.json() as Promise<{ session_id: string; opening: string }>;
}

export async function sendInterrogation(sessionId: string, content: string, onChunk: (t: string) => void) {
  const res = await fetch(`${API}/interrogations/${sessionId}/messages`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ content }),
  });
  await readSSE(res, (e) => { if (e.type === "chunk") onChunk(e.text); });
}
```

- [ ] **Step 2: Create `web/lib/layout.ts`** (tree → React Flow nodes/edges)

```typescript
import { Tree } from "./types";
import type { Node, Edge } from "@xyflow/react";

const X_GAP = 240;
const Y_GAP = 150;

export function kpiColor(sentiment: number, cash: number): string {
  if (cash <= 0) return "#dc2626";                  // dead branch
  if (sentiment >= 60) return "#16a34a";
  if (sentiment >= 40) return "#d97706";
  return "#dc2626";
}

export function treeToFlow(tree: Tree): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  tree.timelines.forEach((tl, row) => {
    tl.rounds.forEach((r) => {
      nodes.push({
        id: `${tl.id}:${r.round_number}`,
        position: { x: r.round_number * X_GAP, y: row * Y_GAP },
        data: {
          label: `R${r.round_number}: ${r.decision.slice(0, 28)}`,
          timelineId: tl.id, round: r.round_number, summary: r.summary, kpis: r.kpis,
        },
        style: {
          border: `2px solid ${kpiColor(r.kpis.sentiment, r.kpis.cash)}`,
          borderRadius: 8, padding: 6, background: "white", width: 200, fontSize: 12,
        },
      });
      // sequential edge within timeline
      const prev = tl.rounds.find((p) => p.round_number === r.round_number - 1);
      if (prev) {
        edges.push({ id: `e-${tl.id}-${r.round_number}`, source: `${tl.id}:${prev.round_number}`, target: `${tl.id}:${r.round_number}` });
      }
    });
    // fork edge from parent timeline
    if (tl.parent_timeline_id && tl.forked_at_round != null && tl.rounds.length > 0) {
      edges.push({
        id: `fork-${tl.id}`,
        source: `${tl.parent_timeline_id}:${tl.forked_at_round}`,
        target: `${tl.id}:${tl.rounds[0].round_number}`,
        animated: true,
        label: tl.label,
        style: { stroke: "#7c3aed" },
      });
    }
  });
  return { nodes, edges };
}
```

- [ ] **Step 3: Create `web/components/MultiverseGraph.tsx`**

```tsx
"use client";
import { ReactFlow, Background, Controls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Tree } from "@/lib/types";
import { treeToFlow } from "@/lib/layout";

export default function MultiverseGraph({
  tree, onSelect,
}: { tree: Tree; onSelect: (timelineId: string, round: number) => void }) {
  const { nodes, edges } = treeToFlow(tree);
  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        onNodeClick={(_, node) => onSelect((node.data as any).timelineId, (node.data as any).round)}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
```

- [ ] **Step 4: Create `web/app/sim/[id]/page.tsx`** (graph shell; side panel filled in Task 13)

```tsx
"use client";
import { use, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import MultiverseGraph from "@/components/MultiverseGraph";
import SidePanel from "@/components/SidePanel";
import { getTree } from "@/lib/api";
import { Tree } from "@/lib/types";

export default function SimPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const rootTl = useSearchParams().get("tl");
  const [tree, setTree] = useState<Tree | null>(null);
  const [selected, setSelected] = useState<{ timelineId: string; round: number } | null>(null);

  const refresh = useCallback(async () => setTree(await getTree(id)), [id]);
  useEffect(() => { refresh(); }, [refresh]);

  if (!tree) return <main className="p-8">Loading multiverse...</main>;
  const empty = tree.timelines.every((t) => t.rounds.length === 0);

  return (
    <main className="flex h-screen">
      <div className="flex-1">
        {empty ? (
          <div className="flex h-full items-center justify-center text-gray-500">
            No rounds yet — make your first decision →
          </div>
        ) : (
          <MultiverseGraph tree={tree} onSelect={(timelineId, round) => setSelected({ timelineId, round })} />
        )}
      </div>
      <SidePanel tree={tree} selected={selected ?? (rootTl ? { timelineId: rootTl, round: 0 } : null)}
                 refresh={refresh} />
    </main>
  );
}
```

- [ ] **Step 5: Verify (build must compile even though SidePanel comes next — create a placeholder now)**

Create `web/components/SidePanel.tsx` minimal placeholder so the page compiles:

```tsx
"use client";
import { Tree } from "@/lib/types";

export default function SidePanel(props: {
  tree: Tree; selected: { timelineId: string; round: number } | null; refresh: () => Promise<void>;
}) {
  return <aside className="w-96 border-l p-4">Select a node.</aside>;
}
```

Run: `npm run build` → Expected: compiles. Visit a sim page from Task 11's flow → "No rounds yet" renders.

- [ ] **Step 6: Commit**

```bash
git add web/lib/api.ts web/lib/layout.ts web/components/ web/app/sim/
git commit -m "feat: multiverse graph rendering with KPI-colored nodes"
```

---

### Task 13: Side panel — run rounds & branch (the live demo loop)

**Files:**
- Modify: `web/components/SidePanel.tsx` (replace placeholder)

**Interfaces:**
- Consumes: `runRound`, `forkTimeline` from `web/lib/api.ts`; `refresh()` from the sim page.
- Produces: panel showing selected round detail (summary, per-agent actions, KPIs); decision input + **Run round** on the selected timeline; **Branch from here** (prompts for alternate decision label, forks, then immediately runs a round with it on the new timeline); live agent-action feed while a round streams. Exposes `onInterrogate(agentId)` hook — wired in Task 14.

- [ ] **Step 1: Replace `web/components/SidePanel.tsx`**

```tsx
"use client";
import { useState } from "react";
import { forkTimeline, runRound } from "@/lib/api";
import { Tree } from "@/lib/types";
import InterrogationPanel from "@/components/InterrogationPanel";

export default function SidePanel({
  tree, selected, refresh,
}: { tree: Tree; selected: { timelineId: string; round: number } | null; refresh: () => Promise<void> }) {
  const [decision, setDecision] = useState("");
  const [feed, setFeed] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [interro, setInterro] = useState<{ agentId: string } | null>(null);

  if (!selected) return <aside className="w-96 border-l p-4 text-gray-500">Select a node.</aside>;

  const timeline = tree.timelines.find((t) => t.id === selected.timelineId);
  const round = timeline?.rounds.find((r) => r.round_number === selected.round);
  const agentName = (id: string) => tree.simulation.agents.find((a) => a.id === id)?.name ?? id;

  async function play(timelineId: string, d: string) {
    setRunning(true);
    setFeed([]);
    await runRound(timelineId, d, (e) => {
      if (e.type === "agent_action") setFeed((f) => [...f, `${agentName(e.action.agent_id)}: ${e.action.action}`]);
      if (e.type === "round_done") setFeed((f) => [...f, `✓ ${e.summary}`]);
    });
    setRunning(false);
    setDecision("");
    await refresh();
  }

  async function branch() {
    const alt = window.prompt("Alternate decision for the new timeline:");
    if (!alt || !round) return;
    const { timeline_id } = await forkTimeline(selected!.timelineId, round.round_number, alt.slice(0, 40));
    await play(timeline_id, alt);
  }

  if (interro && round) {
    return (
      <InterrogationPanel
        timelineId={selected.timelineId} round={round.round_number}
        agent={tree.simulation.agents.find((a) => a.id === interro.agentId)!}
        onClose={() => setInterro(null)}
      />
    );
  }

  return (
    <aside className="flex w-96 flex-col gap-3 overflow-y-auto border-l p-4">
      <h2 className="font-bold">{timeline?.label ?? "timeline"} — round {selected.round || "—"}</h2>

      {round && (
        <>
          <div className="rounded bg-gray-50 p-3 text-sm">{round.summary}</div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>💰 Cash: {Math.round(round.kpis.cash).toLocaleString()}</div>
            <div>📈 Revenue: {Math.round(round.kpis.revenue).toLocaleString()}</div>
            <div>🥧 Share: {round.kpis.market_share.toFixed(1)}%</div>
            <div>❤️ Sentiment: {round.kpis.sentiment.toFixed(0)}</div>
          </div>
          <h3 className="mt-2 font-semibold">Agent actions</h3>
          {round.actions.map((a, i) => (
            <div key={i} className="rounded border p-2 text-sm">
              <div className="flex items-center justify-between">
                <b>{agentName(a.agent_id)}</b>
                <button className="text-xs text-purple-600 underline" onClick={() => setInterro({ agentId: a.agent_id })}>
                  Interrogate
                </button>
              </div>
              {a.action}
            </div>
          ))}
          <button onClick={branch} className="rounded bg-purple-600 px-3 py-2 text-white">
            ⑂ Branch from here
          </button>
        </>
      )}

      <div className="mt-auto border-t pt-3">
        {feed.length > 0 && (
          <div className="mb-2 max-h-40 space-y-1 overflow-y-auto text-xs text-gray-600">
            {feed.map((f, i) => <div key={i}>{f}</div>)}
          </div>
        )}
        <input className="mb-2 w-full rounded border px-3 py-2" placeholder="Next strategic decision..."
               value={decision} onChange={(e) => setDecision(e.target.value)} disabled={running} />
        <button onClick={() => decision.trim() && play(selected.timelineId, decision)} disabled={running}
                className="w-full rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-40">
          {running ? "Simulating..." : "▶ Run round on this timeline"}
        </button>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Placeholder `web/components/InterrogationPanel.tsx`** (so it compiles; real one next task)

```tsx
"use client";
import { Agent } from "@/lib/types";

export default function InterrogationPanel(props: {
  timelineId: string; round: number; agent: Agent; onClose: () => void;
}) {
  return <aside className="w-96 border-l p-4">Interrogation loading... <button onClick={props.onClose}>×</button></aside>;
}
```

- [ ] **Step 3: Verify the full loop live**

With backend + frontend running: setup chat → build → run 2 rounds on main → click round-1 node → Branch from here with a different price → watch the purple fork edge appear and the branch run. Expected: two diverging timelines visible, node colors reflect KPIs.

- [ ] **Step 4: Commit**

```bash
git add web/components/SidePanel.tsx web/components/InterrogationPanel.tsx
git commit -m "feat: round runner and timeline branching UI"
```

---

### Task 14: Interrogation Room UI

**Files:**
- Modify: `web/components/InterrogationPanel.tsx` (replace placeholder)

**Interfaces:**
- Consumes: `startInterrogation`, `sendInterrogation` from `web/lib/api.ts`.
- Produces: frozen-time chat panel with streaming replies.

- [ ] **Step 1: Replace `web/components/InterrogationPanel.tsx`**

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { sendInterrogation, startInterrogation } from "@/lib/api";
import { Agent } from "@/lib/types";

type Msg = { role: "user" | "agent"; text: string };

export default function InterrogationPanel({
  timelineId, round, agent, onClose,
}: { timelineId: string; round: number; agent: Agent; onClose: () => void }) {
  const [session, setSession] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startInterrogation(timelineId, round, agent.id).then(({ session_id, opening }) => {
      setSession(session_id);
      setMsgs([{ role: "agent", text: opening }]);
    });
  }, [timelineId, round, agent.id]);

  useEffect(() => bottom.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);

  async function ask() {
    if (!session || !input.trim() || busy) return;
    const q = input;
    setInput("");
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", text: q }, { role: "agent", text: "" }]);
    await sendInterrogation(session, q, (chunk) =>
      setMsgs((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "agent", text: copy[copy.length - 1].text + chunk };
        return copy;
      })
    );
    setBusy(false);
  }

  return (
    <aside className="flex w-96 flex-col border-l bg-slate-900 p-4 text-slate-100">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h2 className="font-bold">🔍 Interrogation Room</h2>
          <p className="text-xs text-slate-400">{agent.name} · frozen at round {round}</p>
        </div>
        <button onClick={onClose} className="rounded px-2 text-slate-400 hover:text-white">×</button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <span className={`inline-block max-w-[90%] rounded-lg px-3 py-2 text-sm ${
              m.role === "user" ? "bg-blue-600" : "bg-slate-700"}`}>
              {m.text || "…"}
            </span>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(); }}>
        <input className="flex-1 rounded bg-slate-800 px-3 py-2 text-sm" value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder={`Why did you do it, ${agent.name}?`} />
        <button className="rounded bg-purple-600 px-3 py-2 text-sm" disabled={busy}>Ask</button>
      </form>
    </aside>
  );
}
```

- [ ] **Step 2: Verify live (the demo climax)**

Run a sim with a branch where the competitor acted. Click a node → an agent's **Interrogate** → ask "Why did you undercut us this round?" Expected: streamed in-character answer referencing its recorded action/reasoning; ask about a later round → it refuses (time is frozen).

- [ ] **Step 3: Commit**

```bash
git add web/components/InterrogationPanel.tsx
git commit -m "feat: interrogation room with frozen-time streaming chat"
```

---

### Task 15: Timeline comparison charts

**Files:**
- Create: `web/components/CompareStrip.tsx`
- Modify: `web/app/sim/[id]/page.tsx`

**Interfaces:**
- Consumes: `Tree` from page state; Recharts.
- Produces: collapsible bottom strip charting one KPI (selectable) across rounds for ALL timelines — the "A/B readout" visual.

- [ ] **Step 1: Create `web/components/CompareStrip.tsx`**

```tsx
"use client";
import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KPIs, Tree } from "@/lib/types";

const COLORS = ["#2563eb", "#7c3aed", "#16a34a", "#d97706", "#dc2626"];
const KPI_KEYS: (keyof KPIs)[] = ["cash", "revenue", "market_share", "sentiment"];

export default function CompareStrip({ tree }: { tree: Tree }) {
  const [kpi, setKpi] = useState<keyof KPIs>("cash");
  const [open, setOpen] = useState(true);

  const maxRound = Math.max(0, ...tree.timelines.flatMap((t) => t.rounds.map((r) => r.round_number)));
  const data = Array.from({ length: maxRound }, (_, i) => {
    const row: Record<string, number | string> = { round: i + 1 };
    for (const t of tree.timelines) {
      const r = t.rounds.find((r) => r.round_number === i + 1);
      if (r) row[t.label] = r.kpis[kpi];
    }
    return row;
  });

  if (!open) return (
    <button className="border-t p-2 text-sm text-gray-500" onClick={() => setOpen(true)}>▲ Compare timelines</button>
  );

  return (
    <div className="h-56 border-t p-2">
      <div className="flex items-center gap-2 text-sm">
        <button onClick={() => setOpen(false)} className="text-gray-500">▼</button>
        <b>Timeline comparison:</b>
        {KPI_KEYS.map((k) => (
          <button key={k} onClick={() => setKpi(k)}
                  className={`rounded px-2 py-0.5 ${k === kpi ? "bg-blue-600 text-white" : "bg-gray-100"}`}>
            {k}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="round" /><YAxis width={70} /><Tooltip /><Legend />
          {tree.timelines.map((t, i) => (
            <Line key={t.id} dataKey={t.label} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 2: Wire into `web/app/sim/[id]/page.tsx`** — change the left column to a flex column containing the graph and the strip:

```tsx
      <div className="flex flex-1 flex-col">
        <div className="flex-1">
          {empty ? (
            <div className="flex h-full items-center justify-center text-gray-500">
              No rounds yet — make your first decision →
            </div>
          ) : (
            <MultiverseGraph tree={tree} onSelect={(timelineId, round) => setSelected({ timelineId, round })} />
          )}
        </div>
        {!empty && <CompareStrip tree={tree} />}
      </div>
```

Add import: `import CompareStrip from "@/components/CompareStrip";`

- [ ] **Step 3: Verify** — with 2+ timelines, the strip shows diverging KPI lines; switch KPIs. Then commit:

```bash
git add web/components/CompareStrip.tsx web/app/sim/
git commit -m "feat: cross-timeline KPI comparison charts"
```

---

### Task 16: Demo seed script (stage insurance)

**Files:**
- Create: `api/scripts/seed_demo.py`

**Interfaces:**
- Consumes: `build_production_services()` — runs the REAL pipeline once, pre-Demo-Day, so a full multiverse sits in the DB even if wifi/OpenAI dies on stage.

- [ ] **Step 1: Create `api/scripts/seed_demo.py`**

```python
"""Pre-run the demo simulation. Run once the evening before Demo Day.
Usage: uv run python scripts/seed_demo.py
"""
from growme.services import build_production_services

DEMO_TRANSCRIPT = [
    {"role": "user", "content": (
        "I run Saigon Brew Club, a specialty coffee subscription in Ho Chi Minh City. "
        "$50/month, $20,000 budget, targeting urban professionals 25-40. "
        "Main competitor is BeanBox who has 60% of the market. "
        "Goal: 1000 subscribers in 90 days. Market is crowded but growing 20% yearly."
    )},
]

ROOT_DECISIONS = ["Launch at $50/month with influencer marketing", "Double down on influencer spend"]
BRANCH_AT_ROUND = 1
BRANCH_DECISIONS = ["Drop price to $29/month to undercut BeanBox", "Cut marketing to extend runway"]


def run(services, timeline_id, decision):
    print(f"  ▶ {decision}")
    for event in services.run_round_events(timeline_id, decision):
        if event["type"] == "agent_action":
            print(f'    {event["action"]["agent_id"]}: {event["action"]["action"][:70]}')
        if event["type"] == "round_done":
            print(f'    ✓ round {event["round_number"]}: {event["summary"][:80]}')


def main():
    services = build_production_services()
    ids = services.create_simulation(DEMO_TRANSCRIPT)
    print(f'Simulation: {ids["simulation_id"]}')

    for d in ROOT_DECISIONS:
        run(services, ids["timeline_id"], d)

    fork = services.fork(ids["timeline_id"], BRANCH_AT_ROUND, "price war")
    for d in BRANCH_DECISIONS:
        run(services, fork["timeline_id"], d)

    print(f'\nDemo URL: http://localhost:3000/sim/{ids["simulation_id"]}?tl={ids["timeline_id"]}')


if __name__ == "__main__":
    main()
```

- [ ] **Step 2: Run it against the real stack**

Run (from `api/`, with `.env` populated): `uv run python scripts/seed_demo.py`
Expected: prints agent actions round by round, ends with a demo URL; opening the URL shows a 2-timeline multiverse with a fork. Interrogate BeanBox at the fork round as a rehearsal.

- [ ] **Step 3: Commit**

```bash
git add api/scripts/seed_demo.py
git commit -m "feat: demo seed script for stage-proof pre-run simulation"
```

---

### Task 17: Deployment + README + Bedrock addon doc

**Files:**
- Create: `api/Dockerfile`, `README.md`

**Interfaces:**
- Produces: deployable backend container; README with run instructions, architecture summary, and the Bedrock/enterprise addon playbook (pitch material).

- [ ] **Step 1: Create `api/Dockerfile`**

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY pyproject.toml ./
RUN pip install uv && uv pip install --system -r pyproject.toml
COPY src/ src/
COPY schema.sql scripts/ ./
ENV PYTHONPATH=/app/src
EXPOSE 8000
CMD ["uvicorn", "growme.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

- [ ] **Step 2: Verify container locally**

Run (from `api/`): `docker build -t growme-api . && docker run --env-file .env -p 8000:8000 growme-api`
Expected: `curl localhost:8000/health` → `{"status":"ok"}`

- [ ] **Step 3: Deploy**

- Backend: Railway (or AWS App Runner if AWS credits landed) — new project → deploy from repo `api/` dir with Dockerfile, set env vars from `api/.env`.
- Frontend: `cd web && npx vercel --prod`, set `NEXT_PUBLIC_API_URL` to the Railway URL and `OPENAI_API_KEY` in Vercel env.
- Re-run `seed_demo.py` pointed at the production `DATABASE_URL`.

- [ ] **Step 4: Create `README.md`** (repo root)

```markdown
# GrowMe — Git for Business Strategy

AABW 2026 · Founder Mode track · "Organizational AI Memory"

Branch parallel business timelines simulated by AI agents (customer, competitor,
market). Freeze any moment and interrogate an agent about WHY it acted.
Every strategic decision and its full reasoning stays checkpointed forever —
organizational memory you can argue with.

## Run locally
1. `cd api && cp .env.example .env` (fill in Supabase `DATABASE_URL` + `OPENAI_API_KEY`)
2. `uv sync && uv run python scripts/apply_schema.py`
3. `uv run uvicorn growme.main:app --port 8000`
4. `cd web && cp .env.local.example .env.local && npm i && npm run dev`
5. Optional stage insurance: `cd api && uv run python scripts/seed_demo.py`

## Architecture
Next.js + React Flow → FastAPI → LangGraph engine. The Postgres checkpointer IS
the multiverse: timeline = thread, branch = fork-from-checkpoint, interrogation =
checkpoint loaded into a frozen chat. LLMs via LiteLLM (gpt-5.4-mini reasoning /
8b summaries), every call traced in Langfuse.

## Enterprise addons (config, not code)
- **Amazon Bedrock**: set `REASONING_MODEL=bedrock/anthropic.claude-3-5-sonnet-20241022-v2:0`
  plus AWS creds env vars. LiteLLM routes identically — enterprises run GrowMe
  against their own Bedrock VPC endpoint with zero code changes.
- **Zep**: ingest company docs at setup to ground personas in real org knowledge.
- **Auth/workspaces**: Clerk or Cognito in front of the API; `org_id` scoping.
- **IaC**: Terraform for App Runner + RDS.
```

- [ ] **Step 5: Final check + commit**

Run: `cd api && uv run pytest -v` → all PASS. Click through the deployed app once.

```bash
git add api/Dockerfile README.md
git commit -m "feat: containerization, deployment docs, enterprise addon playbook"
```

---

## Execution order & hackathon pacing

| When | Tasks |
|---|---|
| **Day 1 AM** | 1–5 (Task 5 fork test = go/no-go gate for the whole concept) |
| **Day 1 PM** | 6–9 (backend feature-complete), 10 |
| **Day 2 AM** | 11–14 (demo loop + interrogation working end-to-end) |
| **Day 2 PM** | 15–17, run `seed_demo.py`, rehearse the 3-minute pitch twice |

**Cut lines if behind schedule (in cut order):** Task 15 (charts) → Task 17 Docker/deploy (demo from localhost) → setup chat becomes a plain textarea posting one message. Never cut Tasks 5, 13, or 14 — they ARE the product.
