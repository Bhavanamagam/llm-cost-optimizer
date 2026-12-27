# Model Tiers

Tier 1 = frontier, Tier 2 = strong mid-tier, Tier 3 = good for simple work. A model that is not listed for a task is not recommended for that task.

> Sources checked on 2026-12-27. I used the providers' own model-selection guidance, not third-party benchmarks. Where the guidance does not settle a cell, it is marked as my judgement.

## How I placed models

| Size | chat | classification / extraction | summarisation | code generation | RAG / Q&A | agentic |
| --- | --- | --- | --- | --- | --- | --- |
| Flagship | 1 | 1 | 1 | 1 | 1 | 1 |
| Mid | 2 | 2 | 2 | 2 | 2 | 3 |
| Small | 3 | 2 | 3 | not recommended | 3 | not recommended |

## Reasoning and sources
- **Flagship models are tier 1 for every task.** Each provider positions its largest model for the hardest work. Anthropic's model guide says Fable 5.2 is for "the highest available capability" and "demanding reasoning and long-horizon agentic work" (https://platform.claude.com/docs/en/about-claude/models/choosing-a-model). OpenAI's guide suggests GPT-6.3 Astra for complex reasoning and research, and ranks it first for software engineering, followed by Sol, Terra and Luna (https://developers.openai.com/api/docs/guides/model-selection).
- **Mid-tier models are tier 2 for chat, classification, summarisation, code generation and RAG.** Anthropic lists Sonnet 5.6 for "bug fixes, targeted code generation" and well-scoped agentic tool use (same Anthropic page). OpenAI associates GPT-6.1 Terra with "write concise summaries" (same OpenAI page). **Agentic work is tier 3 for mid-tier models: judgement call.** Anthropic says Sonnet handles well-scoped agentic work, but its more capable models are recommended for long, complex agent runs, so I stayed cautious.
- **Small models are tier 3 for simple work, and tier 2 for classification and extraction.** Anthropic describes Haiku 5.5 as "for high-volume, latency-sensitive tasks such as classification, extraction, and routing" (Anthropic page above). OpenAI recommends GPT-6 Luna for "small, repeatable tasks" such as extracting fields and triaging routine requests (OpenAI page above). Google describes Gemini 3.5 Flash-Lite as "a cost-efficient model, optimized for high-volume agentic tasks, translation, and simple data processing" (https://ai.google.dev/gemini-api/docs/pricing, Gemini 3.5 Flash-Lite section).
- **Code generation is "not recommended" for small models.** OpenAI's guide ranks Luna last for software engineering. **Judgement call:** this is my reading of that ranking, not an explicit rule in the guide.
- **Agentic work is "not recommended" for small models.** **Judgement call, and Google disagrees in part:** it describes Flash-Lite as suitable for high-volume agentic tasks. I kept agentic work off the small tier because the tool treats agentic work as multi-step and quality-sensitive, and a wrong recommendation here costs the user more than a missed saving.

## Where I had to use judgement
- The tiers follow model size, not a measured score per model, because many new models have no public score per task yet.
- A user who selects "must stay frontier" is only offered tier 1 models. "Good enough" allows tier 2 and above. "Cheapest that works" allows tier 3.
- Tier sets for individual models should be improved once benchmark links are added.