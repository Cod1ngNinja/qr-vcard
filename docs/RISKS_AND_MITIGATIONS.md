# Risks and Mitigations

- QR payload becomes too dense
  - Mitigation: detect generation failure or excessive module count, automatically fall back from error correction M to L and inform the user via toast. Offer a short note about removing optional fields.

- Scanner incompatibility on some devices
  - Mitigation: prefer vCard 3.0 only, test on iPhone and multiple Android devices. Keep payload fields conservative and labeled correctly.

- vCard escaping/parsing errors
  - Mitigation: unit tests for escaping and folding. Keep vCard generator logic small and auditable.

- localStorage unavailable (private browsing or full storage) or quota issues
  - Mitigation: detect write errors and surface a non-blocking warning. Fall back to in-memory state for the session.

- Long fields triggering folding that some importers mishandle
  - Mitigation: implement RFC-compliant soft folding at 75 octets and test long-field imports.

- Large bundle size slowing initial load
  - Mitigation: avoid heavy dependencies; keep UI library usage minimal and tree-shaken. Lazy-load non-critical components if necessary.
