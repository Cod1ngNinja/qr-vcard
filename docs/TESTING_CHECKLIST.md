# Testing Checklist

Unit
- generateVCard
  - escaping rules for comma, semicolon, backslash, newline
  - CRLF line endings and folding behavior
  - multiple phones/emails/addresses produce correct lines
- storage migration functions

Integration / Manual
- Scan QR produced on iPhone camera and Android camera for a variety of payloads (name-only, full payload, many phones/emails)
- Verify contact imports correctly on iPhone and Android
- Verify PNG and SVG downloads open and are high-resolution

Accessibility
- Keyboard navigation through full form
- Screen reader: ensure labels and headings are logical

Performance
- Lighthouse check: mobile score targets (keep bundle < 200KB gzipped where feasible)

Edge cases
- Very long fields (test folding and scanner behaviour)
- Empty optional arrays
- localStorage unavailable (private mode) — graceful degradation: warn user and avoid crash
