# Manual Setup Steps (things the AI can't do for us)

Every external account, API key, and dashboard we need, with exact click-by-click
steps. Work through this top-to-bottom before Day 4. Items marked **[ONE PERSON]**
are done once for the whole team; items marked **[EVERYONE]** are per-laptop.
(Not sure which items are yours? `WhatYouDo.md` lists them per person.)

**Where keys go:** we keep ONE shared team password doc (Google Doc or whatever we
agree on). Every key/URL created below gets pasted there immediately, with a label.
Keys NEVER go in the git repo — `.env` files are gitignored on purpose.

---

## 1. Local machine setup **[EVERYONE]**

1. Install **Git**: https://git-scm.com/downloads → default options are fine.
2. Install **Python 3.12+**: https://www.python.org/downloads/ → during install,
   tick "Add python.exe to PATH". (Any 3.12+ works; uv downloads 3.12 for the
   project automatically.)
3. Install **uv**: open a terminal and run `pip install uv`
   - Check it works: `python -m uv --version`
4. Install **Node.js 20+ (LTS)**: https://nodejs.org → default options.
   - Check: `node --version`
5. Install your AI coding tool — at least one of:
   - **Claude Code**: https://claude.com/claude-code (needs a Claude account)
   - **Codex**: per its docs (needs an OpenAI account)
6. Clone the repo and verify everything runs:
   ```
   git clone https://github.com/Luigi-Simon/GrowMe.git
   cd GrowMe/api
   python -m uv sync
   python -m uv run pytest        ← must say "1 passed"
   cd ../web
   npm install
   npm run build                  ← must end without errors
   ```
7. Create your local env files (values come from the password doc, next sections):
   - Copy `api/.env.example` → rename the copy to `api/.env`
   - Copy `web/.env.local.example` → rename the copy to `web/.env.local`

**Docker Desktop** (Engineer 2 only, for the deploy task): https://www.docker.com/products/docker-desktop/

---

## 2. GitHub access **[ONE PERSON: repo owner (Luigi)]**

1. Go to https://github.com/Luigi-Simon/GrowMe → **Settings** → **Collaborators**
   → **Add people** → add all 3 other engineers' GitHub usernames.
2. Each invited person: check email/GitHub notifications → **Accept invitation**.
3. Everyone confirm you can push: make any tiny change on a branch and push it.

---

## 3. Supabase (our Postgres database) **[ONE PERSON: Engineer 2]**

1. Go to https://supabase.com → **Start your project** → sign up (GitHub login is easiest).
2. **New project**:
   - Organization: create one, any name.
   - Project name: `growme`
   - Database password: click **Generate** → **copy it into the password doc NOW**
     (you cannot see it again later, only reset it).
   - Region: **Southeast Asia (Singapore)** — closest to Ho Chi Minh City.
   - Click **Create new project**, wait ~2 minutes.
3. Get the connection string:
   - Click the **Connect** button (top of the dashboard).
   - Choose type **URI**. Use the **Session pooler** option (port **5432**).
   - It looks like:
     `postgresql://postgres.abcdefgh:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`
   - Replace `[YOUR-PASSWORD]` with the database password from step 2.
   - Paste the final full string in the password doc as **DATABASE_URL**.
4. Everyone: put that value in `api/.env` as `DATABASE_URL=...`
5. Create our tables (Engineer 2, after cloning + `uv sync`):
   ```
   cd GrowMe/api
   python -m uv run python scripts/apply_schema.py     ← must print "schema applied"
   ```
   (This script arrives with Plan Task 6 — if it doesn't exist yet, do this step
   right after Task 6 is merged.)

**Sanity check:** in Supabase → **Table Editor**, you should see `simulations`,
`timelines`, `rounds` after step 5.

---

## 4. OpenAI (our LLM provider — the most critical key) **[ONE PERSON: Engineer 1]**

We have **$80 of OpenAI API credits** — the whole simulation runs on this account.

1. Go to https://platform.openai.com → sign in to the account that holds the $80
   credits (whoever owns it shares access details in the password doc).
2. Confirm the credits are visible: **Settings → Billing** → credit balance shows.
3. **API keys** (left sidebar or Settings) → **Create new secret key** → name it
   `growme` → copy the key (starts with `sk-`) → password doc as **OPENAI_API_KEY**.
   You see the full key ONLY once — copy it immediately.
4. Everyone: put it in `api/.env` AND `web/.env.local` as `OPENAI_API_KEY=...`
   (backend uses it for the simulation, frontend uses it for the setup chat).
5. **Test it works** (Engineer 1, before Day 4). PowerShell version:
   ```powershell
   $headers = @{ "Authorization" = "Bearer sk-YOUR_KEY_HERE"; "Content-Type" = "application/json" }
   $body = '{"model":"gpt-5.4-mini","messages":[{"role":"user","content":"say hi"}]}'
   Invoke-RestMethod -Uri "https://api.openai.com/v1/chat/completions" -Method Post -Headers $headers -Body $body
   ```
   You should get a JSON reply containing "hi". If you get 401 → wrong key.
   If 404 on the model → the model id changed; check https://platform.openai.com/docs/models
   and update `api/.env` (`REASONING_MODEL`/`FAST_MODEL`) — model ids live in env/config only.
6. **Set a usage limit** so a runaway loop can't burn all $80: Settings → Billing →
   set a monthly budget/alert around $60. Check the usage dashboard each evening.

---

## 5. Langfuse (LLM tracing — partner tool, also demo material) **[ONE PERSON: Engineer 2]**

1. Go to https://cloud.langfuse.com → sign up (GitHub login fine).
2. **New organization** → name `saigooners` → **New project** → name `growme`.
3. It shows **API Keys** on project creation (or: Project **Settings** → **API Keys**
   → **Create new API keys**):
   - **Public key** (`pk-lf-...`) → password doc as **LANGFUSE_PUBLIC_KEY**
   - **Secret key** (`sk-lf-...`) → password doc as **LANGFUSE_SECRET_KEY**
   - Host is `https://cloud.langfuse.com` (already the default in `.env.example`)
4. Everyone: fill both into `api/.env`.
5. Sanity check (after Plan Task 3 exists): run any simulation round, then open
   the Langfuse project → **Traces** — you should see the LLM calls appear.
   **Bookmark this page** — we show it to judges during the pitch.

---

## 6. AABW portal + perks **[BUSINESS TEAM, with Engineer 1 verifying keys work]**

1. Everyone registers on https://aitalent.genaifund.ai and joins the team there
   (whatever team-formation flow the portal has — team name: check with business team).
2. Business team: open the **Perks** tab on Day 1 and collect EVERY relevant code:
   - OpenAI credits (we have $80 already — more headroom never hurts); Groq codes as backup
   - Anthropic / OpenAI credits (backup providers via LiteLLM)
   - AWS credits (needed for the Bedrock addon → AWS track entry)
   - Anything from Langfuse / ClickHouse / Datadog (bonus-prize partner tools)
3. Every redeemed credit/key goes in the password doc with a label and who redeemed it.
4. Business team: confirm the rules on **code written before the hack days** —
   engineers need the answer before running the pre-hackathon spike (see
   HACKATHON_PLAN.md §1).
5. Business team: note submission deadline, demo slot format, and judging flow —
   write them at the top of the password doc.

---

## 7. Vercel (hosts the frontend) **[ONE PERSON: Engineer 3]** — Day 4 evening, not before

Deploy only after Checkpoint C (working product). Localhost is our fallback, so
this whole section is optional-but-nice.

1. Go to https://vercel.com → sign up **with the GitHub account that has repo access**.
2. **Add New…** → **Project** → **Import** the `Luigi-Simon/GrowMe` repo
   (authorize the GitHub app when it asks).
3. On the configure screen:
   - **Root Directory**: click **Edit** → select `web` ← easy to miss, required.
   - Framework preset: Next.js (auto-detected).
4. **Environment Variables** — add both:
   - `NEXT_PUBLIC_API_URL` = the Railway backend URL from §8 (deploy backend FIRST)
   - `OPENAI_API_KEY` = from the password doc
5. Click **Deploy** → wait → you get `https://something.vercel.app` → password doc
   as **FRONTEND_URL**. Open it and click through the whole flow once.
6. Redeploying after code changes: just `git push` — Vercel auto-deploys `main`.

---

## 8. Railway (hosts the backend) **[ONE PERSON: Engineer 2]** — Day 4 evening

1. Go to https://railway.com → sign up with GitHub. (Free trial credits are enough
   for a weekend; it may ask for a card or GitHub verification for the trial.)
2. **New Project** → **Deploy from GitHub repo** → pick `Luigi-Simon/GrowMe`.
3. Click the created service → **Settings**:
   - **Root Directory**: `api` ← required, it finds our Dockerfile there.
4. **Variables** tab → add everything from `api/.env`:
   `DATABASE_URL`, `OPENAI_API_KEY`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`,
   `LANGFUSE_HOST`, and (defaults, but explicit is safer)
   `REASONING_MODEL=openai/gpt-5.4-mini`, `FAST_MODEL=openai/gpt-5.4-nano`.
5. **Settings** → **Networking** → **Generate Domain** → you get
   `https://something.up.railway.app` → password doc as **BACKEND_URL**.
6. Test: open `BACKEND_URL/health` in a browser → must show `{"status":"ok"}`.
7. Go back to Vercel (§7 step 4) and set `NEXT_PUBLIC_API_URL` to this URL, redeploy.
8. Seed the stage-insurance demo against production:
   ```
   cd GrowMe/api
   python -m uv run python scripts/seed_demo.py
   ```
   (with `api/.env` pointing at the production DATABASE_URL — it already does, we
   share one DB). Write the printed demo URL into HACKATHON_PLAN.md §6 AND the
   password doc, swapping `http://localhost:3000` for the Vercel FRONTEND_URL.

---

## 9. AWS (ONLY for the Bedrock addon — skip unless we're ahead of schedule)

1. Redeem AWS credits from the perks tab (business team should have these by Day 2).
2. In the AWS Console (region: `us-east-1` unless the perk says otherwise):
   - Search **Bedrock** → **Model access** → request access to
     **Anthropic Claude 3.5 Sonnet** (usually instant approval).
   - Search **IAM** → **Users** → **Create user** `growme` → attach policy
     **AmazonBedrockFullAccess** → **Create access key** (choose "Application
     running outside AWS") → copy **Access key ID** + **Secret access key** →
     password doc.
3. To flip the engine onto Bedrock, add to `api/.env` (or Railway variables):
   ```
   AWS_ACCESS_KEY_ID=...
   AWS_SECRET_ACCESS_KEY=...
   AWS_REGION_NAME=us-east-1
   REASONING_MODEL=bedrock/anthropic.claude-3-5-sonnet-20241022-v2:0
   ```
   Restart the backend. That's the whole "config change, not code change" pitch line —
   verify one round actually runs on it before claiming it on stage.

---

## Final checklist (tick before Day 4 morning)

- [ ] All 4 engineers: repo cloned, `pytest` passes, `npm run build` passes
- [ ] All 4 engineers: `api/.env` + `web/.env.local` filled and the backend starts
      (`python -m uv run uvicorn growme.main:app --port 8000` → `/health` says ok)
- [ ] Password doc has: DATABASE_URL, OPENAI_API_KEY (tested!), LANGFUSE keys,
      Supabase DB password, portal logins
- [ ] Supabase tables exist (after Task 6)
- [ ] OpenAI credits confirmed + usage limit set; AWS credits if we want the Bedrock addon
- [ ] Business team knows the submission deadline and the fresh-code rule answer
