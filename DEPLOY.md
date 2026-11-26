# GitHub Pages deployment for Physis World Interface

This site is a static Open Agentic Web entry. To deploy on GitHub Pages:

1. Create a new public GitHub repository.
2. Push this repo: `git remote add origin https://github.com/<user>/<repo>.git && git push -u origin main`
3. In the repository settings, go to **Pages** and set the source to the `main` branch, root folder `/`.
4. The site will be available at `https://<user>.github.io/<repo>/`.

Required headers for cross-origin agent artifacts (set by `serve_site.mjs` locally; GitHub Pages serves static files with standard CORS which is sufficient for same-origin access):

- `agent-manifest.json` — public GET
- `physis_world.network.json` — public GET
- `links.json` — public GET

## Devpost submission materials

- **Project URL:** `https://<user>.github.io/<repo>/`
- **YouTube video:** <2 minutes, shows site running in browser + entrant explaining
- **Screenshots:** `screenshots/01-page.png` through `04-lower.png`
- **Project description:** See `PROJECT-DESCRIPTION.md`
