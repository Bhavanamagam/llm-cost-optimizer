# LLM Cost Optimizer

A free web tool that answers one question: **"Could I pay less for the AI APIs I already use?"** You describe your usage in plain English, an AI fills in a form, you check it, and a plain-math engine (no AI) shows what you pay today, what you could pay, and where the savings come from. Every result has its own shareable link with a preview image.

It is built for engineers and founders whose LLM bill is growing, and as a lead-generation tool for Meterline (a fictional company in this assignment that sells committed-use API capacity).

**Live site:** https://llm-cost-optimizer-mu-topaz.vercel.app/

## Screenshots and demo

![Home](docs/screenshots/home.png)
![Results](docs/screenshots/results.png)
![Report](docs/screenshots/report.png)
1. Home page with the plain-English box and form: `docs/screenshots/home.png`
2. Results with the savings breakdown: `docs/screenshots/results.png`
3. A shared report page and its link preview: `docs/screenshots/report.png`

**Demo video:** https://drive.google.com/file/d/1ysvb872shP3nFZMU-JBe9PyTZDv-Nhkz/view?usp=drive_link

**Lighthouse (mobile, 2026-12-27):** Performance 97, Accessibility 100, Best Practices 100.

## What it does

1. Describe your usage in plain English (or fill the form by hand). The form survives a page reload.
2. An AI turns the text into structured fields. Anything the AI had to guess is marked, and you can edit everything. If the AI fails, the manual form still works.
3. A deterministic cost engine (no AI) calculates today's spend and the savings from five levers: cheaper model, routing easy requests to a small model, prompt caching, the batch API, and a committed-capacity discount.
4. You get a public report link with a preview image showing the headline saving.
5. Savings over $1,000 a month mention Meterline. Savings under $50 a month say "you are already running efficiently".

## Quick start

```bash
git clone https://github.com/Bhavanamagam/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
```

Create a file named `.env.local` in the project root:

```
GEMINI_API_KEY=your key from aistudio.google.com
GEMINI_MODEL=the model id you want to use (a small, cheap one is enough)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your Supabase secret key (server only, never share it)
```

Create the database tables once: open Supabase, go to SQL Editor, and run `supabase/reports.sql`, then `supabase/leads.sql`.

```bash
npm run dev          # http://localhost:3000
npx vitest run       # run all tests
npm run lint
npx tsc --noEmit
npm run build
```

**Deploy (Vercel):** import the GitHub repo, add the same four environment variables under Settings, Environment Variables, then redeploy. Environment variables only apply to new deployments.

Without the Gemini variables the AI box says it is not set up and the manual form still works. Without the Supabase variables, sharing says it is not set up.

## Decisions

1. **The AI never does the math.** It only turns text into fields. All money calculations are plain code with unit tests, so the same input always gives the same answer and nobody has to trust a language model with arithmetic.
2. **Recommendations stay with your current provider by default.** An early version picked the cheapest model across all providers and showed savings of about 99%, for example moving from a GPT flagship to a small Mistral model. That ignores the cost of new SDK code, new prompts and re-testing. Now the headline saving only moves a workload between its own provider's models, and a separate box shows the extra saving if you are willing to change provider.
3. **The AI answer is never trusted.** Every field it returns is validated in code. Unknown models are replaced with a default and marked as guessed, absurd numbers are rejected, and the number of lines is capped. If nothing usable comes back, the user gets the manual form.
4. **Reports store only usage numbers, and only the server can touch the database.** The table has Row Level Security on and no public access. The server uses a secret key, recomputes all totals itself and validates ids, so a browser cannot write fake savings into a report.
5. **Email is asked for only after the results, and stored apart from the report.** The public report holds usage numbers only. Emails live in a separate table that only the server can read. No automatic email is sent yet, which is a known limit (a mail service and a verified sending domain would be needed).
6. **Simple in-memory rate limits.** Limits per IP and a daily cap bound AI spend. On serverless hosting each instance has its own memory, so the limits are approximate. This is documented as a known limit, and ARCHITECTURE.md explains what to use at scale.

## Documents

[ARCHITECTURE.md](ARCHITECTURE.md) · [TESTS.md](TESTS.md) · [PRICING_SOURCES.md](PRICING_SOURCES.md) · [MODEL_TIERS.md](MODEL_TIERS.md) · [PROMPTS.md](PROMPTS.md) · [BUILD_LOG.md](BUILD_LOG.md) · [RETRO.md](RETRO.md) · [GTM.md](GTM.md) · [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY.md](LANDING_COPY.md) · [METRICS.md](METRICS.md)