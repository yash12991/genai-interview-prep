# GenAI Interview Preparation — Study Hub

A structured, visual GenAI Interview Preparation repository & static documentation website featuring Markdown notes, custom SVG architecture diagrams, LaTeX math formulas, syntax-highlighted code blocks, dark/light mode, search (`Cmd+K`), and reading progress tracking.

## Local Preview

```bash
# Rebuild docs/ from GenAI Interview Preparation/
node build.mjs

# Serve locally
python3 -m http.server 4173 --directory docs
```

Then open `http://localhost:4173` in your browser.

## Deployment (GitHub Pages / Vercel / Netlify)

- **GitHub Pages:** This repo includes `.github/workflows/deploy-pages.yml`, which automatically runs `node build.mjs` and deploys `docs/` to GitHub Pages on every push to `main`.
- **Vercel / Netlify:** Set the publish/output directory to `docs` (and optionally build command `node build.mjs`).
