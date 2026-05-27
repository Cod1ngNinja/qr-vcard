# CLAUDE.md-style Project Context (short)

Purpose
- A concise repository-level primer for agents and new contributors. Keep this file short; implementation details and rules live under docs/.

What this project is
- vCard QR Generator — single-page React app that turns contact data into vCard 3.0 payloads and renders PNG/SVG QR codes. Client-only, mobile-first, designed for GitHub Pages.

Quick facts
- Tech stack: React + Vite + TypeScript, Tailwind, shadcn/ui, react-hook-form, zod, qrcode, lucide-react.
- Shipping constraints: static site only, no backend, no external network calls for core features.
- Primary goals: accurate vCard 3.0 output, reliable QR scanning/import, PNG+SVG export, localStorage persistence.

Where to read first
1. requirements.md — Product requirements (source of truth)
2. docs/IMPLEMENTATION_PLAN.md — milestones and plan
3. docs/COMPONENT_ARCHITECTURE.md — component responsibilities and data flow
4. docs/DATA_MODEL.md and src/types/contact.ts — canonical types

Key directories
- src/ — application source
- src/components/ — UI components
- src/lib/ — utilities (generateVCard, qrcode wrapper, storage)
- src/types/ — TypeScript interfaces
- docs/ — design, architecture, testing, deployment docs

Commands
- npm run dev      # start dev server (Vite)
- npm run build    # build for production
- npm run preview  # preview build locally
- npm test         # run unit tests
- npm run format   # format + lint

Standards (short)
- TypeScript strict mode (noImplicitAny, strictNullChecks).
- Pin dependency versions in package.json for reproducible builds.
- Keep components small and focused (one component per file).
- Use react-hook-form + zod for forms; App owns generated vCard + QR settings.
- Accessibility: labels, focus states, keyboard navigation, ARIA via shadcn/ui.

Workflows
- Planning: read requirements.md, sketch implementation plan in docs/IMPLEMENTATION_PLAN.md for non-trivial changes.
- Changes: make PR-sized changes; add unit tests for utilities before merging feature work.
- Docs: update docs/ when architecture or public behavior changes, reference in PR.

Notes
- Do not commit secrets. This is a client-only repo.
- Keep CLAUDE-style guidance concise; move details into docs/ where people and agents can find authoritative rules.

Primary docs (short list)
- docs/IMPLEMENTATION_PLAN.md
- docs/COMPONENT_ARCHITECTURE.md
- docs/DATA_MODEL.md
- docs/UI_UX_GUIDELINES.md
- docs/DEPLOYMENT.md
- docs/TESTING_CHECKLIST.md
- docs/RISKS_AND_MITIGATIONS.md
- docs/IMPLEMENTATION_SEQUENCE.md

If you are an AI agent or new contributor: read requirements.md first, then the docs above. Propose a minimal implementation plan and PR-sized tasks.
