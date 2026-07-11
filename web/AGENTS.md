<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# web/ — Frontend (Next.js + React Flow)

Read the root `AGENTS.md` first for the product and the multiverse model. This file
tells you how the frontend is organized and the conventions that keep it coherent.

## Mental model

The frontend is a **viewer and remote control for state that lives in the backend**.
It holds no simulation logic and no derived truth: it fetches the tree, renders it,
sends commands (run round / fork / interrogate), watches SSE events stream by, then
**re-fetches the tree**. When in doubt, re-fetch — don't patch local state to mirror
what you think the backend did. At demo scale this is instant and eliminates a whole
class of drift bugs we have no time to debug on stage.

The ONLY LLM call made from this codebase is the setup chat's small talk
(`app/api/chat/route.ts`, OpenAI via AI SDK). Everything about the simulation —
personas, rounds, interrogation answers — is the backend's job. If you find yourself
adding an LLM call anywhere else here, you're building in the wrong repo half.

## Folder map

```
app/page.tsx            Setup chat (pre-processor). Gathers business context
                        conversationally, then POSTs the raw transcript to the
                        backend /simulations and routes to /sim/[id]?tl=[timelineId].
app/api/chat/route.ts   The one OpenAI-backed chat route (small talk only — the
                        backend does the actual context extraction from transcript).
app/sim/[id]/page.tsx   The main screen: multiverse graph (left), side panel (right),
                        compare strip (bottom). Owns tree state + refresh().
components/             One component per concern, props-driven, no global state:
                        MultiverseGraph (render only), SidePanel (round detail,
                        run-round, branch), InterrogationPanel (frozen chat),
                        CompareStrip (KPI lines across timelines).
lib/types.ts            Mirror of the backend API shapes. THE contract. If backend
                        JSON changes, this file changes in the same PR — nothing
                        else may redeclare these types.
lib/api.ts              All fetch + SSE-reading code. Components never call fetch
                        directly; they call these functions.
lib/layout.ts           Pure function: Tree → React Flow nodes/edges (+ kpiColor).
                        Keep it pure — it's the one bit of frontend logic worth
                        reasoning about carefully (fork edges, positioning).
```

## Conventions (the seams with the backend and between components)

- **Node id convention:** `` `${timelineId}:${round_number}` `` — layout builds them,
  click handlers parse meaning from node `data`, never from the id string.
- **SSE wire format:** backend sends `data: <json>\n\n` lines. `lib/api.ts#readSSE`
  is the single reader implementation; round events are
  `{"type":"agent_action"|...}` ending with `{"type":"round_done"}`, interrogation
  chunks are `{"type":"chunk","text"}` ending with `{"type":"done"}`.
- **Layout semantics:** x-position = round number (so parallel timelines align by
  round, column by column), y-position = timeline row. Fork edges are animated and
  purple, labeled with the branch's decision — that edge IS the "git branch" visual
  the pitch is built on. Node border color comes from `kpiColor` (cash ≤ 0 is a dead
  branch, red).
- **Selected node** state lives in the sim page and flows down as props. Don't add a
  state library; this app has exactly one page of real state.

## Look & feel (deliberate choices — keep them)

- Tailwind utility classes inline; no component library. Light, clean, functional —
  judges look at the graph, not the chrome.
- The **InterrogationPanel is intentionally dark** (slate-900): the mood shift from
  the light dashboard signals "you've entered a different place — time is frozen."
  Don't harmonize it with the rest.
- Everything must look right at 1280×800 (projector). Test there before calling
  any visual task done.

## Version warnings

- **Next.js 16** — trust `node_modules/next/dist/docs/` over your training data
  (params are async: `use(params)` in client pages).
- **AI SDK v7 (`ai@7`, `@ai-sdk/react@4`)** — the implementation plan's chat
  snippets were written against v5 idioms (`useChat`, `sendMessage`, message
  `parts`). Verify against the installed package's types before copying them; if the
  idiom moved, the installed library wins and the plan gets updated in your commit.

## Definition of done for any frontend task

1. `npm run build` compiles with no errors.
2. You clicked through the affected flow against a running backend (or explicitly
   note the backend piece isn't built yet and verify against the plan's stub shape).
3. No fetch calls outside `lib/api.ts`; no type redeclarations outside `lib/types.ts`.
4. Committed with a focused message.
