// TypeScript interfaces for contact model

export type PhoneType =
  | 'mobile'
  | 'work'
  | 'home'
  | 'main'
  | 'fax'
  | 'whatsapp'

export interface Phone {
  id: string // local-only id for react lists
  number: string
  type: PhoneType
}

export type EmailType = 'work' | 'personal' | 'other'

export interface Email {
  id: string
  address: string
  type: EmailType
}

export type WebsiteType = 'company' | 'personal' | 'portfolio' | 'other'

export interface Website {
  id: string
  url: string
  type: WebsiteType
}

export type AddressType = 'work' | 'home' | 'other'

export interface Address {
  id: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
  type: AddressType
}

export interface SocialProfile {
  linkedIn?: string
  twitter?: string
  instagram?: string
  github?: string
}

export interface Contact {
  fullName: string
  firstName?: string
  lastName?: string
  org?: string
  title?: string
  phones: Phone[]
  emails: Email[]
  websites: Website[]
  addresses: Address[]
  social?: SocialProfile
  note?: string
}

export type QrSize = 512 | 1024 | 2048

export interface QRSettings {
  size: QrSize
  errorCorrection: 'M' | 'L'
}

export interface PersistedState {
  version: number
  contact: Contact
  lastGenerated?: {
    vcard: string
    settings: QRSettings
    timestamp: string
  }
}
