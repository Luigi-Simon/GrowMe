# WhatYouDo — your job, explained super simply

One section per person. Find your name/role, read ONLY your section (plus the
"Everyone" bit). If a step says "see manual_steps.md §X", that file has the exact
clicks. If it says "Task N", that's a task in
`docs/superpowers/plans/2026-07-07-growme-implementation.md` — you won't build it by
hand, you'll paste the kickoff prompt from `HACKATHON_PLAN.md` §3 into Claude
Code/Codex and review what it writes.

**The product in one sentence:** a founder describes their business, AI agents
(customer, competitor, market) simulate what happens each round, you can BRANCH
history ("what if I priced differently?") like git branches, and you can INTERROGATE
any agent at any past moment to ask why it did what it did.

---

## 🧑‍🤝‍🧑 Everyone (all 6 of us)

**Before the hackathon (during workshop days, July 8–10):**
1. Make a GitHub account if you don't have one. Send your username to Luigi.
2. Register on the AABW portal (https://aitalent.genaifund.ai), join our team.
3. Engineers: do "Local machine setup" in manual_steps.md §1. Takes ~30 minutes.
4. Read the demo flow at the bottom of HACKATHON_PLAN.md §6 so you know what we're
   building toward. That 3-minute script is the whole game.

**The one rule nobody breaks:** API keys and passwords go in the team password doc,
NEVER into the code or the repo.

---

## 🔧 Engineer 1 — "Engine" (the simulation brain)

**Your job in one sentence:** make the AI agents take turns, make the world update,
and make TIME TRAVEL (forking a timeline) work.

**Download/install (manual_steps.md §1):** Git, Python, uv, Node, Claude Code or Codex.

**Accounts you create:** OpenAI (manual_steps.md §4). You own the OpenAI key — we
have $80 API credits on that account. Create the key, TEST it with the PowerShell
command in that section, set a usage limit, put the key in the password doc.

**Research before Day 4 (~1 hour total):**
- Skim LangGraph's docs on "persistence / checkpoints / time travel" — you don't
  need to master it, just recognize the words `thread_id`, `checkpoint_id`,
  `get_state`, `update_state`.
- Read `api/AGENTS.md` (10 min). It explains why the checkpoint IS our product.

**Your big pre-hackathon mission — THE SPIKE:** by Day 3 evening, run Tasks 2, 3,
4, 5 with your AI tool (one task at a time, kickoff prompt from HACKATHON_PLAN.md §3).
Task 5 is a test that proves forking works. If that test goes green, our product
works. If it doesn't, we all need to know BEFORE the clock starts.
(Business team will confirm whether pre-event code is allowed; if not, you delete
and re-run it live on Day 4 — it'll take 30 minutes the second time.)

**On hack day (in order):** Tasks 2–5 (or re-verify them) → help Engineer 2 wire
the engine into the API (Task 8) → then your special job: run the simulation over
and over and TUNE THE PROMPTS until agent behavior feels causal (a price cut should
make the competitor react to THE PRICE CUT, not something random). Use the
prompt-quality prompt in HACKATHON_PLAN.md §3. This tuning is what makes judges
believe us.

**You're done when:** the fork test passes, AND you can read a round's agent actions
out loud and they sound like a story that makes sense.

---

## 🗄️ Engineer 2 — "Platform" (database + API + deploy)

**Your job in one sentence:** everything the engine needs to remember goes in the
database, and everything the frontend needs to ask for comes through your API.

**Download/install (manual_steps.md §1):** Git, Python, uv, Node, AI tool, **plus
Docker Desktop** (only you need it).

**Accounts you create:** Supabase (manual_steps.md §3 — careful with the database
password, you see it only once) and Langfuse (§5). Later on Day 4 evening: Railway (§8).

**Research before Day 4 (~45 min):**
- Read `api/AGENTS.md`, especially the module map — you own db.py, services.py,
  routes.py.
- Know what "SSE" means: the server sends a stream of small JSON lines so the
  browser can show agent actions live as they happen. Our format:
  `data: {json}\n\n`. That's it, that's the whole technology.

**On hack day (in order):** Task 6 (database tables) → Task 7 (turn the chat
transcript into agent personas) → Task 8 (the API — pair with Engineer 1 here, it's
the trickiest seam) → Task 9 (interrogation backend) → evening: Task 16 (run the
seed script so we have a pre-built demo that works without wifi) → Task 17 (deploy
to Railway, manual_steps.md §8 — if it fights you for 90 minutes, stop, we demo
from localhost).

**You're done when:** `curl localhost:8000/health` says ok, a full
create→round→fork→interrogate flow works via the API, and the seeded demo
simulation exists in Supabase.

---

## 🕸️ Engineer 3 — "Graph" (the multiverse picture)

**Your job in one sentence:** draw the timelines as a beautiful branching graph —
the FIRST thing judges see.

**Download/install (manual_steps.md §1):** Git, Python, uv, Node, AI tool.

**Accounts you create:** none before Day 4. On Day 4 evening: Vercel
(manual_steps.md §7 — remember Root Directory = `web`).

**Research before Day 4 (~45 min):**
- React Flow quickstart (https://reactflow.dev) — just the basics: what a "node"
  and an "edge" are, and that we compute their x/y positions ourselves.
- Read `web/AGENTS.md` — especially the layout rules: x = round number,
  y = timeline row, fork edges are purple and animated.

**On hack day (in order):** Task 10 is already scaffolded, verify it runs → Task 12
(the api client + layout math + the graph itself) → Task 15 (the KPI comparison
chart at the bottom — this one is first to be CUT if we're behind, don't start it
before the graph is solid) → evening: polish at 1280×800 (projector size!) and
deploy to Vercel.

**You're done when:** two timelines with a purple fork edge render on screen, node
colors change with business health (green/amber/red), and clicking a node tells the
side panel what was clicked.

---

## 💬 Engineer 4 — "Experience" (chat + buttons + the mic-drop)

**Your job in one sentence:** the setup chat, the side panel where decisions get
made, and the Interrogation Room — you build the moments the demo is made of, and
YOU DRIVE THE DEMO on stage.

**Download/install (manual_steps.md §1):** Git, Python, uv, Node, AI tool.

**Accounts you create:** none. You use keys from the password doc.

**Research before Day 4 (~45 min):**
- Read `web/AGENTS.md` — especially: the frontend holds no truth, always re-fetch
  the tree after an action.
- Skim the AI SDK `useChat` docs — BUT know that our installed version (v7) may be
  newer than the plan's snippets; the AGENTS.md explains what to do (trust the
  installed library, tell the AI agent to verify).

**On hack day (in order):** Task 11 (setup chat page) → Task 13 (SidePanel: run a
round, watch agent actions stream in, branch from any node) → Task 14 (Interrogation
Panel — the dark-themed chat; the dark theme is ON PURPOSE, it means "time is
frozen here") → evening: rehearse the demo script until you can do it without
thinking, including the recovery steps (refresh → seeded tab → screenshots).

**You're done when:** you can do the full 3-minute demo flow from HACKATHON_PLAN.md
§6 twice in a row without touching the keyboard for anything unplanned.

---

## 📊 Business Person 1 — "Pitch"

**➡ Your full playbook is `ForBusiness.md` — read that file, it's written for you
two and covers everything below in detail (deadlines, research method, deck slides,
judge answers).**

**Your job in one sentence:** own the story: the deck, the 3-minute script, and the
Founder Mode framing ("organizational memory you can argue with").

**Download/research:**
- Read the design spec `docs/superpowers/specs/2026-07-07-growme-architecture-design.md`
  §1, §2 and §10 (pitch + demo script) — that's your raw material.
- Research the judging criteria and the Founder Mode problem statement on the AABW
  portal. Our pitch must literally echo their words: "organizational AI memory",
  "deployment feasibility".

**Before Day 4:** draft the deck (problem → live demo → enterprise story → ask).
Keep it under 8 slides; the demo IS the deck.

**On hack day:** at each checkpoint (HACKATHON_PLAN.md §2) watch the current build
and update the script to match what actually exists. Evening: run the rehearsals,
time them, cut words until it's 3:00 flat. Prepare answers for the two questions
judges always ask: "how is this different from just asking ChatGPT?" (answer:
persistent, forkable, interrogatable state — ChatGPT forgets, we checkpoint) and
"how does this deploy in a real company?" (answer: Postgres+FastAPI they already
run, Bedrock config-flip, Langfuse audit trail).

---

## 🎯 Business Person 2 — "Ops & Perks"

**➡ Your full playbook is `ForBusiness.md` — read that file first. Note: BOTH
business people pitch on stage; roles inside.**

**Your job in one sentence:** everything administrative that would otherwise
interrupt an engineer: registration, perks, deadlines, partner booths.

**Download/research:** none technical. Live in the AABW portal.

**Before Day 4 (this is the critical part):**
- manual_steps.md §6: collect EVERY relevant credit from the Perks tab — we already
  run on $80 of OpenAI credits, so grab extra OpenAI/Anthropic/Groq codes as backups,
  and AWS credits (needed for our AWS-track addon). Paste codes into the password
  doc with labels.
- Get the official answer to: **"is code written before Day 4 allowed?"** Engineer 1
  needs this answer by Day 3 lunch.
- Write the submission deadline + demo slot format at the top of the password doc.

**On hack day:** handle team registration/submission forms completely. Talk to the
AWS booth (we're dual-entering their track) and the Langfuse people (we use their
product — ask what makes a bonus-prize winner). At checkpoints, be the person who
reads the cut-line table (HACKATHON_PLAN.md §4) out loud and keeps us honest about
time. Day 5 morning: own the submission — it's done 30 minutes before the deadline,
not 3 minutes.

---

## The cheat sheet of who to ask

| Problem | Ask |
|---|---|
| "The simulation does something weird" | Engineer 1 |
| "The API/database/deploy is broken" | Engineer 2 |
| "The graph looks wrong" | Engineer 3 |
| "The chat/panel/interrogation UI is broken" | Engineer 4 |
| "What do I say / what's the story" | Business 1 |
| "Where's the key / what's the deadline / perks" | Business 2 |
