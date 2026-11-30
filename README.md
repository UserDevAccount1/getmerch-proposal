# GetMerch · AI Sales Agent Architecture Proposal

Interactive slide-deck proposal (Next.js static export, GitHub Pages).

**Thesis:** keep GoHighLevel as the CRM and channel layer; add a grounded multi-agent brain (n8n + LangGraph + Supabase) where code calculates every quote, AI handles the conversation, and a verifier checks each reply before it is sent.

## Slides
1. Title · 2. Why the current agent hallucinates · 3. GHL audit (interactive) · 4. Tech stack pipeline (interactive)
5. Architecture · 6. Customer-to-close scenario pipeline (interactive) · 7. Before/after simulator
8. Multi-agent inspector · 9. Grounding (catalog + pricing) · 10. Sample setup outputs · 11. Code/workflow/agent matrix
12. Guardrails & testing · 13. 30-60-90 roadmap · 14. Role mapping

Keys: ← → navigate · O overview · P print view · T theme. Deep links: `#1`..`#14`.

## Develop
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
```

## Deploy
Pushing to `main` runs `.github/workflows/deploy.yml` (GitHub Pages via Actions).
Without local git: `node scripts/deploy-gh-pages.mjs source` pushes source via the GitHub API using the `gh` login;
`npm run deploy` builds and publishes `./out` to the `gh-pages` branch.

All names, prices and dates in the deck are illustrative examples.
