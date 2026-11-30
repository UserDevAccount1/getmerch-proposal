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
Hosted on **UserDevAccount1** GitHub Pages, served from the `gh-pages` branch:
https://userdevaccount1.github.io/getmerch-proposal/

GitHub Actions is unavailable on this account (billing lock), so deploy from this machine. No local git is needed; the script uses the `UserDevAccount1` login in `gh`:
```bash
npm run deploy                                         # build + publish ./out to gh-pages
node scripts/deploy-gh-pages.mjs source "message"      # push source to main
```
`.github/workflows/deploy.yml` is kept for when Actions is available again.

All names, prices and dates in the deck are illustrative examples.
