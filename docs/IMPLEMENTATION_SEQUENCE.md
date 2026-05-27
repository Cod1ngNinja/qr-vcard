# Implementation Sequence & Milestones

Phase 0 — Prep
- Create repo scaffolding with Vite + React + TypeScript and Tailwind.
- Configure TypeScript strict settings, ESLint, Prettier.

Phase 1 — Core model & utilities
1. Add types (src/types/contact.ts)
2. Implement generateVCard utility (unit tests)
3. Implement storage helper with versioned schema and migration tests

Phase 2 — Form
1. Implement ContactForm with react-hook-form and zod.
2. Implement DynamicFieldArray for repeatable fields.
3. Auto-save debounce to localStorage.

Phase 3 — QR rendering & export
1. QRPreview: render SVG/Canvas.
2. DownloadActions: PNG/SVG export, copy vCard, native share.
3. Fallback logic for error-correction

Phase 4 — UX polish & accessibility
1. Keyboard navigation, focus states, labels.
2. Toasts and confirmation modal for Clear.

Phase 5 — Testing & deployment
1. Unit tests for vCard utility and storage
2. Manual scan tests and cross-device verification
3. Configure GitHub Pages deployment

Milestone gating
- Gate between phases requires passing unit tests for utilities and a short manual acceptance checklist for scanning (documented in TESTING_CHECKLIST.md).
