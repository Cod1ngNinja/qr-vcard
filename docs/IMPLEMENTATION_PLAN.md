# Implementation Plan

Summary
- Goal: produce a single-page React + Vite TypeScript app that runs entirely client-side on GitHub Pages and generates vCard 3.0 payloads as QR codes (PNG + SVG).
- This document defines milestones, deliverables, and a recommended implementation sequence.

Milestones
1. Project scaffolding
   - Create Vite + React + TypeScript project with Tailwind, shadcn/ui, lucide-react.
   - Configure strict TypeScript, linting, prettier, and basic CI (optional for v1).
2. Core data model & utilities
   - Implement TypeScript types for contact model
   - Implement vCard generator utility with escaping, CRLF, and folding
   - Implement localStorage persistence helpers
3. Form implementation
   - Build ContactForm using react-hook-form, zod for validation
   - Dynamic field arrays for phones, emails, websites, addresses
4. QR generation and export
   - Integrate qrcode for canvas -> PNG and SVG output
   - Implement QR settings (size selector, error correction fallback)
5. UI polish and accessibility
   - shadcn/ui components, focus states, keyboard handling
   - Toasts and confirmation modals
6. Persistence, clear, and share
   - Auto-save to localStorage, restore session, clear flow with confirmation
7. Testing and verification
   - Manual scan tests on iPhone and Android, automated unit tests for vCard generation
8. Deployment
   - GitHub Pages build config and docs

Deliverables
- docs/ — design and architecture docs
- src/ — application source with clear folder structure
- tests/ — unit tests for critical utilities (generateVCard)
- deployment instructions and GitHub Actions (optional)

Acceptance Criteria
- See requirements.md acceptance criteria. All must pass before merging to main.

Notes
- Follow YAGNI: implement only features stated in requirements.md for v1.
