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

## 2. Your hard deadlines (you own these, not the engineers)

| When | What | Miss it = |
|---|---|---|
| **July 10, 9:00 PM** | Confirm our track on Devpost: **Founder Mode**, and dual-enter **Built with AWS** | We can't compete at all |
| **July 11 kick-off** | Attend, note prize details + round-1 judging format + any submission requirements they announce | We fly blind |
| **July 11 night** | Demo video recorded (engineers drive, you direct + time it) | No round-1 pitch backup |
| **July 12, 9:00 AM** | Devpost submission COMPLETE (target 8:30) | Everything was for nothing |

Also on you before Day 4: collect API credits from the portal's Perks tab
(manual_steps.md §6) and get the official answer to "is code written before Day 4
allowed?" — Engineer 1 needs that answer by Day 3 lunch.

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
  market research §3, deck draft §4. Go to workshops that mention our partners
  (AWS, Langfuse) and take notes on what they say makes a winner.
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
