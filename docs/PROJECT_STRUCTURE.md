# Project Structure

Suggested folder layout (authoritative for initial implementation):

src/
├── components/        # React components (one component per file)
│   ├── contact-form/  # Contact form and subcomponents
│   ├── qr-preview/     # QR rendering + actions
│   └── ui/            # small presentational primitives
├── hooks/             # custom hooks (useLocalStorage, useDebouncedEffect)
├── lib/               # utilities (generateVCard, qrcode wrapper, storage)
├── types/             # TypeScript interfaces
├── styles/            # Tailwind and global styles
├── App.tsx
└── main.tsx

docs/                 # design docs and specs
public/               # static assets (favicons)

Tests: tests/ or __tests__ next to modules depending on preference.

Notes
- Keep components small. If a file reaches ~300 lines consider splitting.
