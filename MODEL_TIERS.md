# Model Tiers

Tier 1 = frontier, Tier 2 = strong mid-tier, Tier 3 = good for simple work. A model that is not listed for a task is not recommended for that task.

> TODO before submitting: add at least one public source (benchmark, leaderboard, or provider documentation link) for each row below. "Model X is better" is not a reason. Mark where you used judgement.

## How I placed models

| Size | chat | classification / extraction | summarisation | code generation | RAG / Q&A | agentic |
| --- | --- | --- | --- | --- | --- | --- |
| Flagship | 1 | 1 | 1 | 1 | 1 | 1 |
| Mid | 2 | 2 | 2 | 2 | 2 | 3 |
| Small | 3 | 2 | 3 | not recommended | 3 | not recommended |

## Reasoning
- **Flagship models:** treated as frontier for every task, because each provider positions its largest model for the hardest work. Source: _add provider model-overview page + one benchmark/leaderboard link_.
- **Mid-tier models:** strong on most tasks. Agentic work is set to tier 3, because multi-step reliability usually drops on smaller models. Source: _add agentic benchmark link_. **Judgement call.**
- **Small models:** only recommended for simple, high-volume tasks. Classification and extraction are tier 2 because these are well-suited to small models. Source: _add provider documentation that recommends the small model for classification_. Code generation and agentic work are left out on purpose, which is my judgement.

## Where I had to use judgement
- The tiers follow model size, not a measured score per model, because many new models have no public score per task yet.
- A user who selects "must stay frontier" is only offered tier 1 models. "Good enough" allows tier 2 and above. "Cheapest that works" allows tier 3.
- Tier sets for individual models should be improved once benchmark links are added.
