# Data Model

This file defines the canonical TypeScript interfaces and persistence shape used across the app.

Design goals
- Keep the model minimal and explicitly typed.
- Support multiple entries for repeatable fields.
- Keep field names stable for localStorage migration.

Interfaces (summary)
- Contact
- Phone
- Email
- Website
- Address
- SocialProfile
- QRSettings
- PersistedState

See src/types/contact.ts for authoritative definitions.

Persistence
- PersistedState {
  version: number
  contact: Contact
  lastGenerated?: { vcard: string; settings: QRSettings; timestamp: string }
}

Migration
- Store a numeric version in persisted state. If shape changes, provide a small migration function in storage helper.
