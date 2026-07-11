# ForBusiness — the complete playbook for our 2 business teammates

This file is everything you two do at AABW. The deal is simple: **the 4 engineers
ONLY build. You two do literally everything else** — the story, the slides, the
research, the deadlines, the forms, the talking. If a judge, a form, a deadline, or
a partner booth needs attention, it's yours. An engineer being pulled away from
code to fix a slide is us losing.

**Both of you will be on stage. Both of you pitch.** Decide today who is Voice 1
(opens, tells the story) and who is Voice 2 (closes, handles the business case and
judge questions). You rehearse together, always.

---

## 1. What GrowMe is (so simple you can say it to anyone)

Businesses make big decisions — like "should we charge $50 or $100?" — and they
only get ONE try in real life. If it's wrong, they lose real money.

**GrowMe lets them try the decision in a simulation first.** AI plays the customers,
AI plays the competitor, AI plays the market. You make a decision, they react, and
your business numbers go up or down. And here's the magic part:

1. **You can split time.** Try "$50" in one timeline and "$100" in a parallel
   timeline, and watch both futures happen side by side — like save-files in a
   video game, or branches in a "choose your own adventure" book.
2. **You can question the characters.** Click any past moment, put the AI
   competitor "in a chair," and ask: *"Why did you cut your prices in round 3?"*
   It answers from that exact moment in time — it doesn't know the future.

**Why judges should care (memorize this):** when people leave a company, the
*reasons* behind old decisions leave with them. GrowMe records every decision AND
every reason, forever, and you can still question it years later. That is exactly
what our track ("Founder Mode — Organizational AI Memory") is asking for.

The pitch in one line: **"GrowMe is Git for business strategy — every decision is
saved, branchable, and interrogatable."** (If they don't know Git: "it's version
control — the save-and-branch system every software team on earth uses.")

---

## 1b. How GrowMe actually works (the workflow — memorize this flow)

You will explain this dozens of times. Here it is as 5 steps:

```
STEP 1: DESCRIBE          STEP 2: COMPILE           STEP 3: PLAY ROUNDS
"I sell coffee subs,      GrowMe reads that and     You make a decision
$50/mo, $20k budget,      creates 3 AI characters:  ("launch with influencer
competitor is BeanBox"    🧑 your Customers          marketing") → each AI
(you just chat this)      🏢 your Competitor         reacts → your numbers
                          🌍 the Market              (cash, revenue, share,
                                                     sentiment) move
        ────────────────────────────────────────────────────►

STEP 4: BRANCH (the multiverse)        STEP 5: INTERROGATE (the mic-drop)
Right-click any past round:            Click any round → pick any AI
"what if I'd priced at $100?"          character → ask it questions:
A second timeline splits off           "WHY did you undercut us?"
and both futures run side              It answers from that frozen
by side on a graph.                    moment. It can't see the future.
```

What the judges see on screen: a **git-style graph** of timelines (each node = one
round, colored green/amber/red by business health), a **side panel** where
decisions get made and agents' reactions stream in live, **comparison charts** of
any two timelines, and the dark-themed **Interrogation Room** chat.

What's underneath (say this when someone asks "is it a real product?"): every
round is saved as a checkpoint in a real Postgres database — branching and
interrogation aren't features we faked, they're what checkpoints naturally give
you. Every AI call is traced in Langfuse (audit trail). It deploys on the boring,
trusted stack enterprises already run.

---

## 2. Your hard deadlines (you own these, not the engineers)

| When | What | Miss it = |
|---|---|---|
| **By July 9 evening** | Finish the Financial Services II research (§2b) and hold the team track vote | Track decision made blind |
| **July 10, 9:00 PM** | Confirm our track(s) on Devpost: **Founder Mode** (primary), **Built with AWS** (multiplier), and **Financial Services II** if §2b says go AND organizers allow multi-track entry — **ask an organizer directly, don't assume** | We can't compete at all |
| **July 11 kick-off** | Attend, note prize details + round-1 judging format + any submission requirements they announce | We fly blind |
| **July 11 night** | Demo video recorded (engineers drive, you direct + time it) | No round-1 pitch backup |
| **July 12, 9:00 AM** | Devpost submission COMPLETE (target 8:30) | Everything was for nothing |

Also on you before Day 4: collect API credits from the portal's Perks tab
(manual_steps.md §6) and get the official answer to "is code written before Day 4
allowed?" — Engineer 1 needs that answer by Day 3 lunch.

---

## 2b. The two-track play: Founder Mode + Financial Services II

Here's the strategy. GrowMe is a *decision simulator* — it doesn't care whether the
decision is "price coffee at $50" or "hold how much liquidity in reserve." Same
engine, different costume. So we may pitch it twice:

- **Founder Mode (our home track):** the story is organizational memory — every
  decision and its reasoning saved forever, interrogatable. This pitch is written
  and stays the primary.
- **Financial Services II (GoTymeX):** the story is risk — banks make branching,
  high-stakes decisions under uncertainty, and regulators literally require them to
  explain *why* decisions were made. Branch timelines = scenario/stress testing.
  Interrogation Room = an audit trail you can question. It's the SAME two features,
  described in bank language.

And the overlap is the point: the FS II research makes the Founder Mode pitch
stronger too, because "a digital bank could run treasury stress tests on this" is
the most enterprise-credible sentence we can say to ANY judge.

### Your research mission (do this July 8–9, ~3 hours total)

**Step 1 — Get the raw material.** Log into the AABW portal → Tracks → Financial
Services II (GoTymeX). Copy EVERY problem statement in that track, word for word,
into your research doc. (From our earlier notes, expect things like an "agentic
treasury and capital optimisation engine" and compliance/risk-assessment agents —
but trust the portal, not our notes.)

**Step 2 — Understand the sponsor.** Research GoTymeX: it's connected to GoTyme
(a digital bank — verify who they are, what markets, what products, and what
GoTymeX specifically does, from their own website and recent news). Write 5 bullet
points. If they have a booth or workshop on Days 1–3, GO — ask them directly:
*"what would make you actually pilot a winning solution?"* Write down the answer;
it's gold for the pitch.

**Step 3 — Score every problem statement (the fit test).** For each one, score
0–2 on these five questions (max 10 points):

1. Is it about **decisions under uncertainty**? (not data cleanup, not document
   processing — GrowMe simulates decisions, it doesn't do paperwork)
2. Would someone naturally ask **"what if we did X instead?"** (that's our
   branching multiverse)
3. Does someone (a regulator, an auditor, a boss) need to know **"why was this
   decision made?"** after the fact? (that's our Interrogation Room)
4. Can the outcome be shown as **a few numbers moving over rounds** (liquidity,
   losses, exposure — like our cash/revenue/share/sentiment)?
5. Can we demo it **without real bank data**? (we can simulate a made-up bank; we
   cannot get real transaction data by Saturday)

**Step 4 — Write the one-pager verdict:** the winning problem statement, its
score, and — this is the key deliverable — **the translation table** for the demo:

| GrowMe today (coffee demo) | FS II version |
|---|---|
| Founder describing their business | Treasury/risk lead describing the bank's position |
| Decision: "price at $50 vs $100" | Decision: e.g. "keep 15% vs 25% liquidity buffer" |
| 🧑 Customer agent | Depositors/borrowers agent (withdraw, default, churn) |
| 🏢 Competitor agent | Market shock agent (rate spike, volume surge, rival bank promo) |
| 🌍 Market agent | Regulator/macro agent (rules, stress events) |
| KPIs: cash, revenue, share, sentiment | e.g. liquidity, losses, capital ratio, trust |
| "Why did you undercut us in round 3?" | "Why did depositors run in round 3?" / audit Q&A |

Fill the middle column from the ACTUAL problem statement you picked — the one
above is an illustration, not the answer.

**Step 5 — Bring it to the team vote (July 9 evening).** The engineers decide how
expensive the reskin is (it may be as cheap as a different setup conversation — the
setup chat already turns ANY description into agents). The team votes: FS II yes/no.
Then you confirm tracks on Devpost before July 10, 9 PM — after asking an organizer
whether one team may enter both enterprise tracks. If the answer is no, we stay
Founder Mode and still USE the FS II research as our enterprise slide.

### If we go dual-track: the pitch delta

You do NOT write a second deck. You swap two slides: the demo scenario slide
(bank costume instead of coffee) and the "who pays" slide (GoTymeX's own words
from Step 2). Everything else — workflow, tech credibility, competition — is
identical. Rehearse the bank-flavored 60-second variant separately.

---

## 3. Job A — Market research (Days 1–3, done before the hackathon starts)

You're answering three questions judges WILL ask: *Who else does this? Why are you
different? Who pays for it?* Don't guess — search, read, and write it down.
**Rule: only put a company in the table if you've actually opened its website.**
Making up a competitor fact on stage is how you lose a judge forever.

### How to search (type these into Google, ~30 min each)

- "business simulation software for strategy"
- "AI agents simulate customers market research" (this finds the "synthetic
  research" startups — our closest neighbors)
- "digital twin of customer" / "synthetic focus groups"
- "scenario planning software enterprise"
- "AI market simulation startup" + read any funding news from the last year
- Also check what big consulting firms (McKinsey, BCG…) sell for "strategy
  simulation" — that's the expensive old way we replace.

### Fill this table (aim for 5–8 rows, in your research doc)

| Company/Product | What it does (1 line) | Price if visible | What it CANNOT do that we can |
|---|---|---|---|
| ... | ... | ... | ... |

For the last column, our two unique things are the test: (1) branch parallel
timelines from any past moment, (2) interrogate an agent frozen at that moment.
Most tools you'll find do *forecasting* or *surveys* — not time travel, not
questioning.

### The three answers you extract from the research

1. **"Alternatives exist, but…"** — one sentence per category: spreadsheets and
   gut feeling (free, blind), consultants (slow, expensive), survey/synthetic
   research tools (tell you *what* people think, not *what happens next*, and you
   can't ask "why" after the fact).
2. **Market size, honestly sourced** — find ONE credible number (e.g., market
   research industry size, or scenario-planning software market) and cite where
   it's from on the slide. A sourced small number beats an invented big one.
3. **Who pays** — our answer: founders/strategy teams first (that's our track),
   then enterprises that want decision memory (that's the judges' employers).

---

## 4. Job B — The pitch deck (draft by Day 3, final Day 4 evening)

Eight slides, no more. The live demo is the star; slides are the frame around it.

1. **Title** — GrowMe: Git for Business Strategy. Team name, track.
2. **Problem** — Big decisions are one-shot bets, and the *reasoning* behind them
   evaporates when people leave. (One strong stat or story from your research.)
3. **Solution** — The multiverse + the Interrogation Room, one screenshot each.
4. **LIVE DEMO** — a slide that just says "Live demo." (3 minutes, script in
   HACKATHON_PLAN.md §6. Engineer 4 drives, Voice 1 narrates.)
5. **Why it's real tech** — one diagram (ask Engineer 2 for it at a checkpoint):
   every round is a checkpoint in a real database; branching and interrogation come
   from that. Mention: Langfuse tracing (their partner!), deployable stack.
6. **Competition** — your table, boiled down to 4 rows + our two unique moves.
7. **Business** — who pays, the market number (with source), and the enterprise
   angle: "runs on Postgres+FastAPI they already have; swap to Amazon Bedrock with
   a config change."
8. **Ask/close** — Founder Mode is an investment track (up to $150K): say what
   we'd do with a pilot + the money. End on the one-liner.

**Design rules:** big text, almost no words per slide, every claim on slide 6–7
has a source you can say out loud. Dark theme to match the app's Interrogation Room.

---

## 5. Rehearsal & judge questions (Day 4 evening + Day 5 morning)

Rehearse the full 3 minutes **at least 4 times**, timed, with the real app.
Voice 1: problem + demo narration. Voice 2: tech-credibility slide + business +
close. Swap if it feels wrong — but lock roles by Day 4 dinner.

Answers to memorize (say them in your own words):

- *"Isn't this just ChatGPT with extra steps?"* → "ChatGPT forgets and gives you
  one answer. GrowMe keeps a permanent, branchable record — three AI stakeholders
  react round by round, you can fork history, and you can interrogate any of them
  at any frozen moment. You can't do any of that in a chat window."
- *"Is the simulation actually accurate?"* → "It's a wind tunnel, not a crystal
  ball. It won't tell you the future, it stress-tests your reasoning — and unlike a
  consultant's report, every assumption is recorded and questionable afterwards."
- *"How does this deploy in a real company?"* → "Postgres, FastAPI, and Next.js —
  what enterprises already run. LLM calls route through one config file, so their
  own Amazon Bedrock endpoint is a config flip. Every AI call is already traced in
  Langfuse for audit."
- *"Who's the customer?"* → from your research (§3, answer 3).

**On stage disaster rule:** if the app breaks, Voice 1 keeps talking (the story
works even over screenshots) while Engineer 4 switches to the seeded backup tab.
Silence is the only real failure.

---

## 6. Your day-by-day at a glance

- **Days 1–3:** deadlines table §2 (track confirmation!), perks collection,
  **the FS II research mission §2b (July 8–9, verdict by the 9th evening)**,
  market research §3, deck draft §4. Go to workshops that mention our partners
  (AWS, Langfuse) and visit the **GoTymeX booth** — take notes on what they say
  makes a winner.
- **Day 4:** you're at every checkpoint (times in HACKATHON_PLAN.md §2) watching
  the demo take shape and rewriting the script to match reality. Between
  checkpoints: finalize deck, visit AWS + Langfuse booths, prep the Devpost
  submission page (text, screenshots) so night-time is just uploading. Evening:
  direct the demo video recording, rehearse.
- **Day 5:** submit by 8:30 AM. Rehearse once more. Pitch. Talk to every
  enterprise person who approaches the table afterwards — "pilot conversations"
  are literally a prize of this event.

**The only rule:** never interrupt an engineer mid-task. Collect questions and
bring them to a checkpoint. If it's truly urgent, message Engineer 2 (Platform) —
they coordinate the build.
