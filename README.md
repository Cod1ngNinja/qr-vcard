# vCard QR Generator

A production-quality, mobile-first single-page application that generates vCard 3.0 QR codes for easy contact sharing.

## Features

- 📇 Full vCard 3.0 support (name, phones, emails, websites, addresses, social profiles, notes)
- 📱 QR code generation with PNG and SVG export
- 🌙 Auto dark mode (follows system preference)
- 💾 Auto-saves form data to localStorage
- 📤 Native Share API support on mobile
- ⌨️ Keyboard accessible
- 🔒 100% client-side — no backend, no tracking

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
```

Built files are in `dist/`.

## GitHub Pages Deployment

### Option A: GitHub Actions (recommended)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          VITE_BASE_PATH: /qr-vcard/
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

### Option B: Manual

```bash
VITE_BASE_PATH=/qr-vcard/ npm run build
# Push dist/ to gh-pages branch
```

> Replace `/qr-vcard/` with your actual repository name.

## Technology Stack

| Layer | Library |
|-------|---------|
| Framework | React 18 + Vite 6 + TypeScript |
| Styling | Tailwind CSS v3 |
| Components | Radix UI primitives (shadcn/ui style) |
| Forms | react-hook-form + zod |
| QR Generation | qrcode |
| Icons | lucide-react |

## Screenshots

<!-- Add screenshots here after deployment -->

## License

MIT
