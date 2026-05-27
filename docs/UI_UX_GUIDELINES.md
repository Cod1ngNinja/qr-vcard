# UI / UX Guidelines

Design language
- Minimal, neutral, professional. Inspired by Linear and Stripe.
- Use Inter as primary font with system-ui fallback.

Layout
- Mobile-first: stack form, generate action, then QR section.
- Desktop: two-column grid (form left 60%, preview right 40%).

Spacing
- Use 8px baseline but scale up: 8, 12, 16, 20, 24, 32, 40.
- Form rows: 16px vertical gap. Section padding: 20px.

Controls
- Primary action: Generate QR (prominent). On mobile it's sticky at the bottom edge with safe-area inset.
- Secondary actions: Download, Copy, Clear grouped under QR preview.

Accessibility
- All inputs must have labels. Use aria-describedby for helper text.
- Keyboard: Tab order must be logical; modals trap focus.

Mobile specifics
- Sticky generate: full-width button with 16px margin above safe area.
- On generate: smooth scroll to QR preview and focus first control in the preview (e.g., Download PNG).

Forms
- Use accordions or cards to break sections; keep Identity open by default, others collapsible to reduce cognitive load.

Feedback
- Use subtle toasts for non-blocking messages (copied, generated, fallback notice).
