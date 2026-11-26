# Deployment

**Deployed and live:** https://ilpez00.github.io/physis-world-interface/
(GitHub Pages, `main` branch, repository root, HTTPS enforced.)

Verified on 2026-11-26:

| Check | Result |
|---|---|
| `/` | 200 |
| `/agent-manifest.json` | 200, `Access-Control-Allow-Origin: *` |
| `/physis_world.network.json` | 200 |
| `/links.json` | 200 |
| `/runtime/index.js` | 200 |
| Page rendered in a browser | "Observed by physis-next: 107 entities, 67 relations." |
| Assistant boot | reaches "needs your AI provider key", i.e. the runtime starts |

GitHub Pages sends `Access-Control-Allow-Origin: *` on the static files, so
another agentic site can fetch this site's manifest and network definition.

## Updating the deployment

```bash
git push origin main      # Pages rebuilds in about a minute
gh api repos/ilPez00/physis-world-interface/pages --jq .status   # "built"
```

`build_network.mjs --check` must pass before a push that changes the network.

## Devpost submission materials

- **Project URL:** https://ilpez00.github.io/physis-world-interface/
- **Repository:** https://github.com/ilPez00/physis-world-interface
- **YouTube video:** still to record with narration — under 2 minutes, must show
  the site running in a browser and the entrant explaining it
- **Screenshots:** `screenshots/01-page.png` through `04-lower.png`
- **Project description:** `PROJECT-DESCRIPTION.md`
