# Component Architecture

This document breaks the UI into focused components, lists responsibilities, props, and state ownership so implementation is straightforward.

Top-level
- App
  - Responsibility: top-level state for generated vCard text, QR settings, and persistence coordination.
  - Owns: generated vCard string, QR image cache, QR size & error-correction preference.
  - Children: ContactForm, QRPreview, DownloadActions, ToastContainer

Major Components
- ContactForm
  - Responsibility: present the full contact form using react-hook-form and zod integration.
  - Props: onGenerate(vcardText: string), initialValues?: Contact
  - State: form state managed by react-hook-form. Local UI state for expanded sections (accordion).
  - Children: IdentitySection, PhonesSection, EmailsSection, WebsitesSection, AddressesSection, SocialSection, NotesSection

- DynamicFieldArray (generic)
  - Responsibility: reusable dynamic list for phones, emails, websites, addresses.
  - Props: name (form path), itemDefault, renderItem({index, remove, fields})
  - State: none; integrates with react-hook-form's useFieldArray

- QRPreview
  - Responsibility: render QR preview SVG or canvas, show status messages about fallback error-correction
  - Props: vcardText: string | null, settings: QRSettings
  - State: rendering status, lastError

- DownloadActions
  - Responsibility: provide Download PNG/SVG, Copy vCard, Share (navigator.share), Clear button
  - Props: vcardText: string | null, qrCanvasRef, onClear()

- Toasts + Modal (from shadcn/ui)
  - Responsibility: user feedback and Clear confirmation modal

Small Components
- FieldRow, LabelledInput, TypeSelect, SectionCard
  - Responsibility: UI primitives, consistent spacing and accessibility

Libraries & Utilities
- src/lib/generateVCard.ts — vCard generator
- src/lib/qrcode.ts — wrapper around qrcode package for PNG/SVG and fallback handling
- src/lib/storage.ts — localStorage helpers and versioning

Interaction Model
- User edits form: react-hook-form updates form state; onChange triggers debounce save to localStorage
- User taps Generate: ContactForm validates via zod; if valid, calls onGenerate with generated vCard string; App stores and passes to QRPreview
- QRPreview renders QR; if qrcode fails due to size, App retries with lower error-correction and shows toast
