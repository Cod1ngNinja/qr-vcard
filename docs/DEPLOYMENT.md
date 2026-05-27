# Deployment

Target: GitHub Pages (static site)

Build
- Use Vite's static build: `vite build`.
- Use `gh-pages` or GitHub Actions to publish `dist/` to `gh-pages` branch or `docs/` folder.

Recommendations
- Prefer GitHub Actions workflow that builds on push to main and publishes to GitHub Pages.
- Ensure `homepage` or `base` is configured in Vite when deploying to a subpath (project pages).

CI (optional)
- Run TypeScript checks, linters, and unit tests on PRs. Keep the pipeline fast.

Offline
- Client-side only; enable caching headers for assets via GitHub Pages defaults. Consider adding Workbox or a small service worker later if PWA is desired.

Security
- No secrets. Do not store API keys. Keep `index.html` free of inline scripts that could be XSS vectors.
