# AI Transparency & Disclaimer — PATHORA AI

## Hybrid Architecture Overview
PATHORA combines two deterministic and generative pathways server-side (`server/src/services/aiService.js`):

1. **Google Gemini 2.0 Flash (`GEMINI_API_KEY` configured):** Generates customized weekly study rationales, project extensions, and context-aware mentor coaching over HTTPS with a 15-second `AbortController` timeout.
2. **Adaptive Demo Engine (Default / Fallback):** Executes locally using curated skill rubrics, weekly phase templates, daily time blocks, and portfolio project blueprints across 10 core engineering roles whenever `GEMINI_API_KEY` is absent or an external API call fails/times out.

## Important Limitations Users Must Know
- **No Accuracy Guarantee:** Generative AI can hallucinate outdated tool versions, omit prerequisite computer science topics, or misread regional hiring expectations. Validate suggestions against real job postings and official documentation.
- **Difficulty Estimates & Resource Pricing:** GitHub repository difficulty levels (`Pathora Estimate: Beginner/Intermediate/Advanced`) are heuristic approximations computed by Pathora. Learning resource prices/availability marked `Verify on provider` should be checked directly on the external platform.
- **Research Separation:** AI Research explicitly separates `Retrieved Sources` (external URLs + snippets) from AI-generated study explanations.
- **Readiness Scores Are Educational Benchmarks:** Calculated percentages compare your self-reported skill levels against Pathora's structured curriculum matrix — not employer hiring rubrics.
- **No Fabricated Analytics:** Progress hours and streaks strictly aggregate verified task completions (`roadmap_task`, `mission_task`), completed resources (`resource`), and completed saved portfolio projects (`project`) recorded by your account.
- **Prompt Safety:** Avoid entering private keys, confidential company code, or sensitive personal identifiers into mentor chats.
